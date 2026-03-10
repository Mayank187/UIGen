import { Monitor, Code, Eye } from "lucide-react";
import { useState, useMemo } from "react";

export default function PreviewPanel({ code }) {
  const [view, setView] = useState("preview"); // "preview" | "code"

  const iframeSrc = useMemo(() => {
    if (!code) return "";
    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <script src="https://cdn.tailwindcss.com"><\/script>
  <style>
    body {
      margin: 0;
      padding: 24px;
      min-height: 100vh;
      display: flex;
      align-items: flex-start;
      justify-content: center;
      background: #fafafa;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }
    .component-wrapper {
      width: 100%;
      max-width: 800px;
    }
  </style>
</head>
<body>
  <div class="component-wrapper">
    ${code}
  </div>
</body>
</html>`;
  }, [code]);

  return (
    <div className="flex-1 flex flex-col bg-zinc-900 min-w-0">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-zinc-800 shrink-0">
        <div className="flex items-center gap-2">
          <Monitor size={14} className="text-zinc-500" />
          <span className="text-xs font-medium text-zinc-400">Preview</span>
        </div>
        <div className="flex items-center bg-zinc-800 rounded-lg p-0.5">
          <button
            onClick={() => setView("preview")}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium transition-all ${
              view === "preview"
                ? "bg-zinc-700 text-zinc-200 shadow-sm"
                : "text-zinc-500 hover:text-zinc-400"
            }`}
          >
            <Eye size={12} /> Preview
          </button>
          <button
            onClick={() => setView("code")}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium transition-all ${
              view === "code"
                ? "bg-zinc-700 text-zinc-200 shadow-sm"
                : "text-zinc-500 hover:text-zinc-400"
            }`}
          >
            <Code size={12} /> Code
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 relative min-h-0">
        {!code ? (
          <div className="flex flex-col items-center justify-center h-full text-center gap-3 opacity-40">
            <div className="w-16 h-16 rounded-2xl border-2 border-dashed border-zinc-700 flex items-center justify-center">
              <Monitor size={24} className="text-zinc-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-zinc-500">
                Component preview
              </p>
              <p className="text-xs text-zinc-600 mt-1">
                Your generated UI will appear here
              </p>
            </div>
          </div>
        ) : view === "preview" ? (
          <iframe
            srcDoc={iframeSrc}
            title="Component Preview"
            className="w-full h-full border-0 bg-white rounded-bl-lg"
            sandbox="allow-scripts"
          />
        ) : (
          <div className="h-full overflow-auto p-4">
            <pre className="text-xs leading-relaxed text-emerald-300/90 font-mono whitespace-pre-wrap">
              <code>{code}</code>
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
