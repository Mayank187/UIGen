import { User, Bot, Copy, Check } from "lucide-react";
import { useState } from "react";

export default function MessageBubble({
  role,
  content,
  isLast,
  isStreaming,
}) {
  const [copied, setCopied] = useState(false);
  const isUser = role === "user";

  // Extract code block for copy button
  const codeMatch = content.match(/```(?:html)?\s*\n([\s\S]*?)```/);
  const hasCode = !!codeMatch;

  const handleCopy = () => {
    if (codeMatch) {
      navigator.clipboard.writeText(codeMatch[1].trim());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Render content with basic formatting
  const renderContent = () => {
    if (!content) {
      return (
        <span className="inline-block w-1.5 h-4 bg-indigo-400 animate-blink rounded-sm" />
      );
    }

    // Split by code blocks and render
    const parts = content.split(/(```(?:html)?\s*\n[\s\S]*?```)/);
    return parts.map((part, i) => {
      const codeBlockMatch = part.match(/```(?:html)?\s*\n([\s\S]*?)```/);
      if (codeBlockMatch) {
        return (
          <div key={i} className="relative mt-2 mb-1">
            <div className="flex items-center justify-between px-3 py-1.5 bg-zinc-950 rounded-t-lg border border-b-0 border-zinc-700">
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
                html
              </span>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 text-[10px] text-zinc-500 hover:text-zinc-300 transition-colors"
              >
                {copied ? (
                  <>
                    <Check size={10} /> Copied
                  </>
                ) : (
                  <>
                    <Copy size={10} /> Copy
                  </>
                )}
              </button>
            </div>
            <pre className="p-3 bg-zinc-950 rounded-b-lg border border-zinc-700 overflow-x-auto text-xs leading-relaxed text-emerald-300/90 font-mono">
              <code>{codeBlockMatch[1].trim()}</code>
            </pre>
          </div>
        );
      }
      // Render plain text with bold support
      return (
        <span key={i} className="whitespace-pre-wrap">
          {part.split(/(\*\*.*?\*\*)/).map((seg, j) => {
            if (seg.startsWith("**") && seg.endsWith("**")) {
              return (
                <strong key={j} className="font-semibold text-zinc-200">
                  {seg.slice(2, -2)}
                </strong>
              );
            }
            return seg;
          })}
        </span>
      );
    });
  };

  return (
    <div className={`animate-fade-in-up flex gap-3 py-3 ${isUser ? "" : ""}`}>
      {/* Avatar */}
      <div
        className={`shrink-0 w-7 h-7 rounded-lg flex items-center justify-center mt-0.5 ${
          isUser ? "bg-zinc-800" : "bg-indigo-600/20"
        }`}
      >
        {isUser ? (
          <User size={14} className="text-zinc-400" />
        ) : (
          <Bot size={14} className="text-indigo-400" />
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="text-[11px] font-medium text-zinc-500 mb-1">
          {isUser ? "You" : "UIGen"}
        </p>
        <div
          className={`text-sm leading-relaxed ${
            isUser ? "text-zinc-300" : "text-zinc-400"
          }`}
        >
          {renderContent()}
          {isStreaming && isLast && content && (
            <span className="inline-block w-1.5 h-4 bg-indigo-400 animate-blink rounded-sm ml-0.5 align-middle" />
          )}
        </div>
      </div>
    </div>
  );
}
