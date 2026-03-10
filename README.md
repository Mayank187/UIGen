<div align="center">

# ⚡ UIGen

### AI-Powered UI Component Generator

Describe any UI component in plain English — get production-ready HTML + Tailwind CSS in seconds.

Chat on the left. Live preview on the right. Powered by your own self-hosted model.

&nbsp;

![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React_19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Tailwind](https://img.shields.io/badge/Tailwind_v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Vite](https://img.shields.io/badge/Vite_6-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Ollama](https://img.shields.io/badge/Ollama-000000?style=for-the-badge&logo=ollama&logoColor=white)

</div>

&nbsp;

## What is UIGen?

UIGen is a local-first web application that converts natural language descriptions into fully styled front-end components. It connects to a self-hosted **Ollama** instance on your network, streams the model's response token-by-token into a chat panel, and simultaneously renders the generated component in a live iframe preview — all in real time.

No cloud APIs. No data leaves your network. Just you, your model, and instant UI.

&nbsp;

## Features

| | Feature | Description |
|---|---|---|
| 💬 | **Conversational Chat** | Describe components naturally — the model remembers context across the conversation |
| 👁️ | **Live Preview** | Generated components render in real-time inside a sandboxed iframe as tokens stream in |
| 📋 | **Code View & Copy** | Toggle between visual preview and raw HTML — one-click copy to clipboard |
| ⚡ | **Streaming Responses** | Tokens appear as they arrive from Ollama — no waiting for the full response |
| 🔍 | **Detailed Logging** | Every request is traced with a unique ID — token counts, throughput, and errors logged |
| 🌙 | **Dark Theme** | Professional, developer-focused UI built with Tailwind CSS |
| 🔒 | **Fully Local** | Runs entirely on your machine/LAN — zero data sent to external services |

&nbsp;

## How It Works

```
┌──────────────┐       POST /api/chat        ┌──────────────┐      stream       ┌──────────────┐
│              │  ──────────────────────────► │              │ ───────────────►  │              │
│   React UI   │       SSE stream back       │   FastAPI    │    Ollama API     │  Ollama LLM  │
│  (Vite dev)  │  ◄────────────────────────  │   Backend    │ ◄───────────────  │  (your host) │
│              │                             │              │                   │              │
└──────────────┘                             └──────────────┘                   └──────────────┘
   localhost:5173                               localhost:8000                   your-ip:11434
```

1. You type a description like *"A pricing card with three tiers and a popular badge"*
2. The frontend sends your chat history to the FastAPI backend
3. The backend prepends a system prompt and streams the request to Ollama
4. Tokens flow back via SSE — the chat panel shows the text, and the preview panel renders the HTML live
5. When complete, you can toggle between **Preview** and **Code** view, or **Copy** the snippet

&nbsp;

## Prerequisites

Before you begin, make sure you have the following installed:

| Tool | Version | What it does | Install |
|------|---------|-------------|---------|
| **Python** | ≥ 3.11 | Runs the backend server | [python.org](https://python.org) |
| **UV** | latest | Fast Python package manager | `pip install uv` |
| **Node.js** | ≥ 18 | Runs the frontend dev server | [nodejs.org](https://nodejs.org) |
| **Ollama** | latest | Hosts the LLM on your network | [ollama.com](https://ollama.com) |

> **Ollama setup:** Make sure Ollama is running and the model is pulled.
> For example: `ollama pull qwen3.5:4b` on your Ollama host machine.

&nbsp;

## Setup

### Step 1 — Clone the repository

```bash
git clone <your-repo-url>
cd UIGen
```

&nbsp;

### Step 2 — Configure environment

Copy the example env file and edit it with your Ollama host IP:

```bash
cp backend/example.env backend/.env
```

Then open `backend/.env` and set your values:

```env
OLLAMA_BASE_URL=http://<your-ollama-ip>:11434
OLLAMA_MODEL=qwen3.5:4b
```

> **Note:** If Ollama runs on the same machine, use `http://localhost:11434`.
> For a different machine on your LAN, use its IP address (e.g. `http://192.168.1.5:11434`).

&nbsp;

### Step 3 — Start the backend

```bash
cd backend

# Create virtual environment
uv venv

# Install dependencies
uv pip install -e .

# Start the server (with hot-reload)
uv run uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

You should see startup logs like:

```
14:32:01 │ INFO    │ uigen │ Config loaded  → OLLAMA_BASE_URL=http://192.168.1.5:11434  MODEL=qwen3.5:4b
14:32:01 │ INFO    │ uigen │ Server starting → checking Ollama connectivity …
14:32:02 │ INFO    │ uigen │ Ollama reachable → available models: ['qwen3.5:4b']
```

Verify the API is running:

```bash
curl http://localhost:8000/api/health
# → {"status":"ok","model":"qwen3.5:4b","ollama_url":"http://192.168.1.5:11434"}
```

&nbsp;

### Step 4 — Start the frontend

Open a **second terminal**:

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

```
  VITE v6.x.x  ready in 300ms

  ➜  Local:   http://localhost:5173/
```

> Vite automatically proxies all `/api/*` requests to the backend at `localhost:8000` — no manual CORS configuration needed in development.

&nbsp;

### Step 5 — Open the app

Navigate to **http://localhost:5173** in your browser and start generating components!

&nbsp;

## Usage Examples

Here are some prompts to try:

| Prompt | What you get |
|--------|-------------|
| *"A user profile card with avatar, name, bio, and a follow button"* | Clean card component with hover effects |
| *"A pricing table with three tiers — free, pro, enterprise — with a popular badge on pro"* | Responsive grid pricing layout |
| *"A login form with email, password, remember me checkbox, and submit"* | Form with proper inputs, labels, and focus states |
| *"A notification toast with an icon, message, and close button"* | Dismissable notification with inline JS |
| *"A sidebar navigation with icons, active state, and a collapse toggle"* | Interactive sidebar with transitions |

&nbsp;

## Project Structure

```
UIGen/
│
├── backend/                    # ── Python / FastAPI ──
│   ├── main.py                 # Server, routes, Ollama streaming, logging
│   ├── pyproject.toml          # Dependencies & project metadata (UV)
│   ├── example.env             # Template — copy to .env
│   └── .env                    # Your local config (gitignored)
│
├── frontend/                   # ── React / Vite ──
│   ├── index.html              # HTML entry point
│   ├── package.json            # Dependencies & scripts
│   ├── vite.config.js          # Vite config + API proxy
│   └── src/
│       ├── main.jsx            # React mount point
│       ├── App.jsx             # Root layout — state, streaming, code extraction
│       ├── index.css           # Tailwind v4 import + custom animations
│       └── components/
│           ├── ChatPanel.jsx   # Message list + input textarea
│           ├── MessageBubble.jsx   # Message rendering, code blocks, copy button
│           └── PreviewPanel.jsx    # Live iframe preview + code toggle
│
├── .gitignore
├── CLAUDE.md                   # AI assistant project context
└── README.md
```

&nbsp;

## Configuration Reference

All configuration is done via environment variables in `backend/.env`:

| Variable | Description | Default |
|----------|-------------|---------|
| `OLLAMA_BASE_URL` | Full URL of your Ollama server (including port) | `http://localhost:11434` |
| `OLLAMA_MODEL` | Ollama model name to use for generation | `qwen3.5:4b` |

### Customizing the system prompt

The system prompt that instructs the model how to generate components lives in `backend/main.py` → `SYSTEM_PROMPT`. You can edit it to:
- Change the default styling (e.g. light theme instead of slate/blue)
- Add specific component libraries or patterns
- Adjust verbosity of the explanation text

&nbsp;

## Backend Logging

The backend logs every request with a unique 8-character request ID for easy tracing:

```
14:32:05 │ INFO    │ uigen │ [a3f1b2c4] POST /api/chat → 1 messages │ last user: "A card with heading and close button"
14:32:05 │ INFO    │ uigen │ [a3f1b2c4] Connecting to Ollama …
14:32:05 │ INFO    │ uigen │ [a3f1b2c4] Ollama responded HTTP 200
14:32:12 │ INFO    │ uigen │ [a3f1b2c4] Stream complete → 347 tokens in 6.8s (51.0 tok/s)
```

**What gets logged:**
- Startup config & Ollama connectivity check
- Each request with message count and prompt preview
- Ollama HTTP status on connection
- Stream completion with token count, duration, and throughput (tok/s)
- All errors: connection refused, HTTP errors, timeouts, malformed JSON

&nbsp;

## Tech Stack

<table>
<tr>
<td width="50%">

### Backend
| | |
|---|---|
| **Runtime** | Python 3.11+ |
| **Framework** | FastAPI 0.115+ |
| **Server** | Uvicorn (ASGI) |
| **HTTP Client** | httpx (async streaming) |
| **Config** | python-dotenv |
| **Package Manager** | UV |

</td>
<td width="50%">

### Frontend
| | |
|---|---|
| **Library** | React 19 |
| **Bundler** | Vite 6 |
| **Styling** | Tailwind CSS v4 |
| **Icons** | lucide-react |
| **Markdown** | react-markdown |

</td>
</tr>
</table>

&nbsp;

## Tips & Troubleshooting

### The model generates poor or broken HTML

Smaller models (4B params) can struggle with complex layouts. Try:
- Using a larger model: `qwen3.5:9b`, `qwen3.5:14b`, or `codellama:13b`
- Simplifying your prompt — describe one component at a time
- Being more specific: *"a card with rounded-xl, shadow-lg, white background"*

### Cannot connect to Ollama

Check the startup logs. If you see:
```
Cannot connect to Ollama at http://192.168.1.5:11434 — is it running?
```
- Verify Ollama is running: `ollama list` on the host machine
- Check the IP is correct and port 11434 is accessible from your machine
- Ensure no firewall is blocking the connection

### Frontend shows "Error: Could not reach the backend"

- Make sure the backend is running on port 8000
- Check the terminal running `uvicorn` for error messages
- Verify with: `curl http://localhost:8000/api/health`

### Production build

```bash
cd frontend
npm run build
```

This outputs a static `dist/` folder. Serve it with any static file server (nginx, caddy, `python -m http.server`, etc.) and point your API requests to the backend.

&nbsp;

---

<div align="center">

Built with FastAPI, React, Tailwind CSS, and Ollama

</div>
