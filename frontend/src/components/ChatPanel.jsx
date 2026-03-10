import { useState, useRef, useEffect } from "react";
import MessageBubble from "./MessageBubble";
import { Send, Square } from "lucide-react";

export default function ChatPanel({ messages, isStreaming, onSend, onStop }) {
  const [input, setInput] = useState("");
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!isStreaming) inputRef.current?.focus();
  }, [isStreaming]);

  const submit = () => {
    const text = input.trim();
    if (!text || isStreaming) return;
    setInput("");
    onSend(text);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div className="flex flex-col w-[480px] min-w-[380px] border-r border-zinc-800 bg-zinc-950">
      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center gap-3 opacity-50">
            <div className="w-12 h-12 rounded-2xl bg-zinc-800 flex items-center justify-center">
              <span className="text-2xl">⚡</span>
            </div>
            <div>
              <p className="text-sm font-medium text-zinc-400">
                Describe a UI component
              </p>
              <p className="text-xs text-zinc-600 mt-1 max-w-[260px]">
                e.g. "A pricing card with three tiers, popular badge on the
                middle one, and CTA buttons"
              </p>
            </div>
          </div>
        )}
        {messages.map((msg, i) => (
          <MessageBubble
            key={i}
            role={msg.role}
            content={msg.content}
            isLast={i === messages.length - 1}
            isStreaming={isStreaming && i === messages.length - 1}
          />
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input area */}
      <div className="shrink-0 border-t border-zinc-800 p-3">
        <div className="flex items-end gap-2 bg-zinc-900 rounded-xl border border-zinc-800 focus-within:border-indigo-500/50 transition-colors px-3 py-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Describe a component…"
            rows={1}
            className="flex-1 bg-transparent text-sm text-zinc-100 placeholder-zinc-600 resize-none outline-none max-h-32 leading-relaxed"
            style={{
              height: "auto",
              minHeight: "24px",
              maxHeight: "128px",
              overflow: input.split("\n").length > 4 ? "auto" : "hidden",
            }}
            onInput={(e) => {
              e.target.style.height = "auto";
              e.target.style.height =
                Math.min(e.target.scrollHeight, 128) + "px";
            }}
            disabled={isStreaming}
          />
          {isStreaming ? (
            <button
              onClick={onStop}
              className="shrink-0 p-1.5 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
              title="Stop generating"
            >
              <Square size={14} />
            </button>
          ) : (
            <button
              onClick={submit}
              disabled={!input.trim()}
              className="shrink-0 p-1.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 disabled:opacity-30 disabled:hover:bg-indigo-600 transition-colors"
              title="Send"
            >
              <Send size={14} />
            </button>
          )}
        </div>
        <p className="text-[10px] text-zinc-600 mt-1.5 text-center">
          Press <kbd className="px-1 py-0.5 rounded bg-zinc-800 text-zinc-500 text-[10px]">Enter</kbd> to send · <kbd className="px-1 py-0.5 rounded bg-zinc-800 text-zinc-500 text-[10px]">Shift+Enter</kbd> for new line
        </p>
      </div>
    </div>
  );
}
