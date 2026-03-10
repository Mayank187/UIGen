"""UIGen Backend – FastAPI server that proxies chat to Ollama and streams responses."""

from __future__ import annotations

import json
import logging
import os
import time
import uuid
from typing import AsyncIterator

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

load_dotenv()

# ── Logging ────────────────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s │ %(levelname)-7s │ %(name)s │ %(message)s",
    datefmt="%H:%M:%S",
)
logger = logging.getLogger("uigen")

OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "qwen3.5:4b")

logger.info("Config loaded  → OLLAMA_BASE_URL=%s  MODEL=%s", OLLAMA_BASE_URL, OLLAMA_MODEL)

SYSTEM_PROMPT = """\
You are **UIGen**, an expert front-end component generator.

When the user describes a UI element, respond with:
1. A SHORT plain-english explanation (1-3 sentences max) of what you built.
2. A single fenced code block (```html ... ```) containing a **self-contained HTML snippet** that uses **Tailwind CSS** utility classes.

Rules for the HTML:
- Do NOT include <html>, <head>, or <body> – output only the component markup.
- Assume Tailwind CSS is already loaded via CDN.
- Use modern, clean design: rounded corners, subtle shadows, pleasant color palette (slate/blue/white).
- Add hover & focus states, smooth transitions (transition-all duration-200).
- Use semantic HTML (<button>, <header>, <section>, etc.).
- Keep it responsive (use flex, grid, max-w, mx-auto, etc.).
- If the user asks for interactive behaviour (toggle, close, etc.), add minimal inline JavaScript using onclick or <script> at the end.
- Never use external images; use placeholder divs or SVG icons from heroicons inline if needed.
- Output ONLY the explanation + one code block. Nothing else.
"""

app = FastAPI(title="UIGen API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Startup check ──────────────────────────────────────────────────────────────
@app.on_event("startup")
async def on_startup():
    logger.info("Server starting → checking Ollama connectivity …")
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            resp = await client.get(f"{OLLAMA_BASE_URL}/api/tags")
            models = [m["name"] for m in resp.json().get("models", [])]
            logger.info("Ollama reachable → available models: %s", models)
            if not any(OLLAMA_MODEL in m for m in models):
                logger.warning(
                    "Model '%s' NOT found on Ollama. Available: %s",
                    OLLAMA_MODEL,
                    models,
                )
    except httpx.ConnectError:
        logger.error(
            "Cannot connect to Ollama at %s — is it running?", OLLAMA_BASE_URL
        )
    except Exception as exc:
        logger.error("Ollama health check failed: %s", exc)


# ── Streaming logic ────────────────────────────────────────────────────────────
async def _stream_ollama(messages: list[dict], req_id: str) -> AsyncIterator[str]:
    """Stream tokens from Ollama and yield SSE-formatted chunks."""
    ollama_messages = [{"role": "system", "content": SYSTEM_PROMPT}] + messages
    token_count = 0
    start = time.perf_counter()

    logger.info("[%s] Connecting to Ollama …", req_id)

    try:
        async with httpx.AsyncClient(
            timeout=httpx.Timeout(180.0, connect=10.0)
        ) as client:
            async with client.stream(
                "POST",
                f"{OLLAMA_BASE_URL}/api/chat",
                json={
                    "model": OLLAMA_MODEL,
                    "messages": ollama_messages,
                    "stream": True,
                    "options": {"temperature": 0.4, "num_predict": 4096},
                },
            ) as response:
                logger.info(
                    "[%s] Ollama responded HTTP %s", req_id, response.status_code
                )
                response.raise_for_status()

                async for line in response.aiter_lines():
                    if not line:
                        continue
                    try:
                        data = json.loads(line)
                    except json.JSONDecodeError as exc:
                        logger.warning(
                            "[%s] Skipping malformed Ollama chunk: %s", req_id, exc
                        )
                        continue

                    token = data.get("message", {}).get("content", "")
                    if token:
                        token_count += 1
                        yield f"data: {json.dumps({'content': token})}\n\n"

                    if data.get("done"):
                        elapsed = time.perf_counter() - start
                        tps = token_count / elapsed if elapsed > 0 else 0
                        logger.info(
                            "[%s] Stream complete → %d tokens in %.1fs (%.1f tok/s)",
                            req_id,
                            token_count,
                            elapsed,
                            tps,
                        )
                        yield f"data: {json.dumps({'done': True})}\n\n"

    except httpx.ConnectError:
        logger.error(
            "[%s] Connection refused — Ollama at %s unreachable",
            req_id,
            OLLAMA_BASE_URL,
        )
        yield f"data: {json.dumps({'content': '**Error:** Cannot connect to Ollama. Is it running?', 'done': True})}\n\n"
    except httpx.HTTPStatusError as exc:
        logger.error(
            "[%s] Ollama returned HTTP %s: %s",
            req_id,
            exc.response.status_code,
            exc.response.text[:300],
        )
        yield f"data: {json.dumps({'content': f'**Error:** Ollama returned HTTP {exc.response.status_code}.', 'done': True})}\n\n"
    except httpx.ReadTimeout:
        elapsed = time.perf_counter() - start
        logger.error("[%s] Read timeout after %.0fs", req_id, elapsed)
        yield f"data: {json.dumps({'content': '**Error:** Request timed out waiting for the model.', 'done': True})}\n\n"
    except Exception as exc:
        logger.exception("[%s] Unexpected error during stream", req_id)
        yield f"data: {json.dumps({'content': f'**Error:** {type(exc).__name__}: {exc}', 'done': True})}\n\n"


# ── Routes ─────────────────────────────────────────────────────────────────────
@app.post("/api/chat")
async def chat(request: Request) -> StreamingResponse:
    body = await request.json()
    messages: list[dict] = body.get("messages", [])

    req_id = uuid.uuid4().hex[:8]
    last_user = next(
        (m["content"][:80] for m in reversed(messages) if m["role"] == "user"), "—"
    )
    logger.info(
        '[%s] POST /api/chat → %d messages │ last user: "%s%s"',
        req_id,
        len(messages),
        last_user,
        "…" if len(last_user) >= 80 else "",
    )

    return StreamingResponse(
        _stream_ollama(messages, req_id), media_type="text/event-stream"
    )


@app.get("/api/health")
async def health():
    logger.info("GET /api/health")
    return {"status": "ok", "model": OLLAMA_MODEL, "ollama_url": OLLAMA_BASE_URL}
