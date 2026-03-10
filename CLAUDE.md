# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

UIGen is an AI-powered UI component generator. Users describe a UI component in plain English, and an LLM (via Ollama) generates HTML/Tailwind CSS code that renders in a live iframe preview.

## Development Commands

### Backend (FastAPI + UV)
```bash
cd backend
uv venv                                                        # First-time setup
uv pip install -e .                                            # Install dependencies
uv run uvicorn main:app --reload --host 0.0.0.0 --port 8000   # Start dev server
```

### Frontend (React + Vite)
```bash
cd frontend
npm install          # First-time setup
npm run dev          # Start dev server at http://localhost:5173
npm run build        # Production build
npm run preview      # Preview production build
```

No test or lint commands are currently configured.

## Architecture

### Data Flow
1. User types a description → `ChatPanel.jsx` captures input
2. `App.jsx` POSTs to `/api/chat` and reads a streaming SSE response
3. `backend/main.py` forwards the request to Ollama and streams tokens back
4. `App.jsx` extracts the HTML code block via regex as tokens arrive
5. `PreviewPanel.jsx` injects the extracted HTML into a sandboxed `<iframe>` using `srcDoc`, with CDN-loaded Tailwind CSS included

### Backend (`backend/main.py`)
- Single FastAPI app with two endpoints: `GET /api/health` and `POST /api/chat`
- Acts as a streaming proxy between the frontend and Ollama
- System prompt instructs Ollama to produce self-contained HTML/Tailwind components
- CORS is open to all origins (development setup)
- Configuration via `.env`: `OLLAMA_BASE_URL` and `OLLAMA_MODEL`

### Frontend (`frontend/src/`)
- **`App.jsx`**: Root state owner — chat history, streaming control (`AbortController`), current preview code. Handles SSE parsing and regex-based HTML extraction from model output.
- **`ChatPanel.jsx`**: Chat UI with auto-growing textarea. Send/Stop button toggles based on streaming state.
- **`MessageBubble.jsx`**: Renders user and assistant messages, extracts and syntax-highlights code blocks, provides copy-to-clipboard.
- **`PreviewPanel.jsx`**: Toggle between live Preview (iframe) and Code (syntax highlighted) views. Injects Tailwind CDN into iframe `srcDoc`.
- **`index.css`**: Tailwind v4 import + custom keyframe animations (`blink`, `fade-in-up`, `pulse-glow`) and dark scrollbar styles.

### API Proxy
Vite proxies `/api/*` → `http://localhost:8000` in development, so frontend and backend run on separate ports without CORS issues during development.

## Environment Setup
Copy `backend/example.env` to `backend/.env` and configure:
- `OLLAMA_BASE_URL` — URL of the Ollama instance (can be remote)
- `OLLAMA_MODEL` — model to use (default: `qwen3.5:4b`)

## Tech Stack
- **Backend**: Python 3.11+, FastAPI, Uvicorn, httpx, python-dotenv, UV package manager
- **Frontend**: React 19, Vite 6, Tailwind CSS 4, lucide-react, react-markdown
