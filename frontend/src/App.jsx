import { useState, useRef, useCallback } from "react";
import ChatPanel from "./components/ChatPanel";
import PreviewPanel from "./components/PreviewPanel";
import { Sparkles } from "lucide-react";

export default function App() {
  const [messages, setMessages] = useState([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [currentCode, setCurrentCode] = useState("");
  const abortRef = useRef(null);

  const extractHtmlCode = (text) => {
    // Match ```html ... ``` or ``` ... ``` blocks containing HTML
    const fenced = text.match(/```(?:html)?\s*\n([\s\S]*?)```/);
    if (fenced) return fenced[1].trim();
    // Fallback: if the whole thing looks like HTML
    const trimmed = text.trim();
    if (trimmed.startsWith("<") && trimmed.endsWith(">")) return trimmed;
    return null;
  };

  const handleSend = useCallback(
    async (userText) => {
      if (isStreaming) return;

      const userMsg = { role: "user", content: userText };
      const assistantMsg = { role: "assistant", content: "" };

      setMessages((prev) => [...prev, userMsg, assistantMsg]);
      setIsStreaming(true);

      const history = [...messages, userMsg].map(({ role, content }) => ({
        role,
        content,
      }));

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: history }),
          signal: controller.signal,
        });

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let accumulated = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split("\n");

          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            const payload = JSON.parse(line.slice(6));

            if (payload.done) break;
            if (payload.content) {
              accumulated += payload.content;

              setMessages((prev) => {
                const updated = [...prev];
                updated[updated.length - 1] = {
                  role: "assistant",
                  content: accumulated,
                };
                return updated;
              });

              // Live-update preview as code block grows
              const code = extractHtmlCode(accumulated);
              if (code) setCurrentCode(code);
            }
          }
        }
      } catch (err) {
        if (err.name !== "AbortError") {
          setMessages((prev) => {
            const updated = [...prev];
            updated[updated.length - 1] = {
              role: "assistant",
              content:
                "**Error:** Could not reach the backend. Make sure the FastAPI server is running.",
            };
            return updated;
          });
        }
      } finally {
        setIsStreaming(false);
        abortRef.current = null;
      }
    },
    [messages, isStreaming]
  );

  const handleStop = () => {
    abortRef.current?.abort();
    setIsStreaming(false);
  };

  const handleClear = () => {
    setMessages([]);
    setCurrentCode("");
  };

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-3 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-sm shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-600">
            <Sparkles size={16} className="text-white" />
          </div>
          <h1 className="text-lg font-semibold tracking-tight">
            UI<span className="text-indigo-400">Gen</span>
          </h1>
          <span className="ml-2 text-[11px] font-medium px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400">
            AI Component Generator
          </span>
        </div>
        <button
          onClick={handleClear}
          className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors px-3 py-1.5 rounded-md hover:bg-zinc-800"
        >
          Clear chat
        </button>
      </header>

      {/* Main split layout */}
      <div className="flex flex-1 min-h-0">
        <ChatPanel
          messages={messages}
          isStreaming={isStreaming}
          onSend={handleSend}
          onStop={handleStop}
        />
        <PreviewPanel code={currentCode} />
      </div>
    </div>
  );
}
