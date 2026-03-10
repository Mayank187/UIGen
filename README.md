# UIGen – AI Component Generator

A web app that turns plain-english descriptions into live UI components. Chat on the left, instant preview on the right.

Powered by a self-hosted Ollama model.

![stack](https://img.shields.io/badge/FastAPI-009688?style=flat&logo=fastapi&logoColor=white) ![stack](https://img.shields.io/badge/React-61DAFB?style=flat&logo=react&logoColor=black) ![stack](https://img.shields.io/badge/Tailwind-06B6D4?style=flat&logo=tailwindcss&logoColor=white) ![stack](https://img.shields.io/badge/Ollama-000?style=flat&logo=ollama&logoColor=white)

---

## Features

- **Chat interface** – describe any UI component in natural language
- **Live preview** – see the generated component rendered in real-time as the model streams
- **Code view** – toggle between preview and raw HTML/Tailwind code
- **Copy to clipboard** – one-click copy of generated code
- **Streaming responses** – tokens appear as they arrive from the model
- **Dark theme** – clean, professional developer-focused UI

---

## Prerequisites

| Tool     | Version | Install                                  |
| -------- | ------- | ---------------------------------------- |
| Python   | ≥ 3.11  | https://python.org                       |
| UV       | latest  | `pip install uv`                         |
| Node.js  | ≥ 18    | https://nodejs.org                       |
| Ollama   | latest  | https://ollama.com – running on your LAN |

Make sure Ollama is running and accessible. Default config expects it at `http://192.168.1.2:11434` with the `qwen3.5:4b` model pulled.

---

## Setup

### 1. Clone & enter the project

```bash
cd "C:/My Data/Projects/UIGen"
```

### 2. Backend (FastAPI + UV)

```bash
cd backend

# Create a virtual environment and install dependencies
uv venv
uv pip install -e .

# Configure your Ollama endpoint (edit if needed)
# The .env file is pre-configured for 192.168.1.2:11434
# Edit backend/.env if your Ollama host is different

# Start the server
uv run uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The API will be live at **http://localhost:8000**. Verify with:

```bash
curl http://localhost:8000/api/health
```

### 3. Frontend (React + Vite)

Open a **new terminal**:

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

The app will be live at **http://localhost:5173**.

Vite proxies `/api/*` requests to the backend automatically — no CORS issues in dev.

---

## Usage

1. Open **http://localhost:5173** in your browser
2. Type a component description, e.g.:
   - *"A card with a user avatar, name, bio, and a follow button"*
   - *"A pricing table with three tiers – free, pro, enterprise"*
   - *"A login form with email, password, remember me checkbox, and submit button"*
3. The model streams its response into the chat panel
4. The preview panel renders the component live as code arrives
5. Toggle **Preview / Code** to see the raw HTML
6. Click **Copy** on any code block to grab the snippet

---

## Project Structure

```
UIGen/
├── backend/
│   ├── main.py            # FastAPI server + Ollama streaming proxy
│   ├── pyproject.toml      # Python dependencies (UV)
│   ├── .env                # Ollama config (gitignored)
│   └── example.env         # Template for .env
├── frontend/
│   ├── src/
│   │   ├── App.jsx         # Main split-panel layout
│   │   ├── components/
│   │   │   ├── ChatPanel.jsx      # Chat messages + input
│   │   │   ├── MessageBubble.jsx  # Individual message rendering
│   │   │   └── PreviewPanel.jsx   # Live component preview + code view
│   │   ├── index.css       # Tailwind + custom animations
│   │   └── main.jsx        # React entry point
│   ├── index.html
│   ├── vite.config.js      # Vite config with API proxy
│   └── package.json
├── .gitignore
└── README.md
```

---

## Configuration

All config lives in `backend/.env`:

| Variable         | Description                    | Default                       |
| ---------------- | ------------------------------ | ----------------------------- |
| `OLLAMA_BASE_URL`| URL of your Ollama server      | `http://192.168.1.2:11434`    |
| `OLLAMA_MODEL`   | Model to use for generation    | `qwen3.5:4b`                  |

---

## Tips

- **Larger models produce better code.** If you have the VRAM, try `qwen3.5:9b` or larger.
- The system prompt instructs the model to output Tailwind HTML. You can customize it in `backend/main.py` → `SYSTEM_PROMPT`.
- For production, run `npm run build` and serve the `dist/` folder with any static file server.
