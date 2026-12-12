import { useEffect, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import {
  FiLayers,
  FiFile,
  FiCopy,
  FiCheck,
  FiDownload,
  FiX,
  FiMinus,
  FiMaximize2,
  FiCode,
  FiPlay,
} from "react-icons/fi";

import {
  closeArtifactPanel,
  toggleArtifactPanelMinimized,
} from "../redux/messageSlice";

export default function Artifact() {
  const dispatch = useDispatch();
  const { artifacts, artifactPanelOpen, artifactPanelMinimized } = useSelector(
    (state) => state.message
  );

  const [activeArtifactIndex, setActiveArtifactIndex] = useState(0);
  const [activeFileIndex, setActiveFileIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  
  // ✅ Tabs: 'code' | 'preview'
  const [activeView, setActiveView] = useState("code");

  // ✅ Slider Logic
  const [panelWidth, setPanelWidth] = useState(450);
  const [isDragging, setIsDragging] = useState(false);
  const sidebarRef = useRef(null);

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isDragging) return;
      // Calculate new width based on mouse position from the right edge of screen
      const newWidth = window.innerWidth - e.clientX;
      if (newWidth > 320 && newWidth < 800) {
        setPanelWidth(newWidth);
      }
    };

    const handleMouseUp = () => setIsDragging(false);

    if (isDragging) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging]);

  const artifact = artifacts[activeArtifactIndex];
  const files = artifact?.files || [];
  const file = files[activeFileIndex];
  const code = file?.code || "";

  useEffect(() => {
    setActiveArtifactIndex(0);
    setActiveFileIndex(0);
    setActiveView("code");
  }, [artifacts]);

  useEffect(() => {
    setCopied(false);
  }, [activeFileIndex, activeArtifactIndex]);

  if (!artifactPanelOpen) return null;

  if (artifactPanelMinimized) {
    return (
      <div className="fixed bottom-6 right-6 z-40">
        <button
          type="button"
          onClick={() => dispatch(toggleArtifactPanelMinimized())}
          className="flex items-center gap-2 rounded-full border border-white/10 bg-[#11141b] px-4 py-2.5 text-xs text-slate-200 shadow-lg shadow-black/40 transition hover:bg-[#181c25]"
        >
          <FiLayers size={14} className="text-indigo-400" />
          {artifacts.length} artifact{artifacts.length === 1 ? "" : "s"}
          <FiMaximize2 size={12} className="text-slate-500" />
        </button>
      </div>
    );
  }

  const handleCopy = async () => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Copy failed:", err);
    }
  };

  const handleDownload = () => {
    if (!file) return;
    const blob = new Blob([code], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.filename?.split("/").pop() || "artifact.txt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // ✅ Generate combined HTML for the iframe preview
  // ✅ Generate combined HTML for the iframe preview
  // ✅ Generate combined HTML for the iframe preview
  const generatePreviewHTML = () => {
    let html = "";
    let css = "";
    let js = "";
    let isReact = false;
    let mainComponentName = "App";

    files.forEach((f) => {
      const ext = f.filename?.split(".").pop()?.toLowerCase();

      if (ext === "html") {
        html += f.code;
      } else if (ext === "css") {
        css += f.code;
      } else if (ext === "js" || ext === "jsx" || ext === "tsx") {
        js += f.code + "\n";
        if (f.code.includes("import React") || f.code.includes("useState") || ext === "jsx") {
          isReact = true;
          const fileName = f.filename?.split("/").pop() || "";
          const guessedName = fileName.replace(/\.(jsx|js|tsx)$/, "");
          if (guessedName && guessedName !== "index") {
            mainComponentName = guessedName;
          }
        }
      }
    });

    // Basic HTML/CSS/JS Preview
    if (!isReact) {
      return `
        <!DOCTYPE html>
        <html>
          <head>
            <script src="https://cdn.tailwindcss.com"></script>
            <style>${css}</style>
          </head>
          <body>
            ${html || '<div id="root"></div>'}
            <script>
              try { ${js} } catch (e) { 
                document.body.innerHTML += '<div style="color:red; padding:20px; font-family:monospace;">Error: ' + e.message + '</div>'; 
              }
            </script>
          </body>
        </html>
      `;
    }

    // ---------------------------------------------------------
    // REACT PREVIEW CLEANUP
    // ---------------------------------------------------------
    
    // 1. Strip ALL imports (React, CSS, Icons, etc.)
    // This regex catches: import './App.css', import React from 'react', import { X } from 'y'
    let cleanJs = js.replace(/import\s+(?:(?:[\w*\s{},]*)\s+from\s+)?['"].*?['"];?/g, "");

    // 2. Strip ALL exports
    cleanJs = cleanJs.replace(/export\s+default\s+/g, "");
    cleanJs = cleanJs.replace(/export\s+(const|let|var|function|class)\s+/g, "$1 ");

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8" />
          <script src="https://unpkg.com/react@18/umd/react.development.js" crossorigin></script>
          <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js" crossorigin></script>
          <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
          <script src="https://cdn.tailwindcss.com"></script>
          <style>
            ${css}
            /* Global reset for preview */
            body { margin: 0; font-family: sans-serif; }
            /* Custom error UI */
            #error-overlay {
              display: none;
              position: absolute;
              top: 0; left: 0; right: 0; bottom: 0;
              background: #0b0d12;
              color: #ef4444;
              padding: 20px;
              font-family: monospace;
              white-space: pre-wrap;
              z-index: 9999;
            }
          </style>
        </head>
        <body>
          <div id="root"></div>
          <div id="error-overlay"></div>

          <!-- Expose React hooks globally so the cleaned code can use them -->
          <script>
            const { useState, useEffect, useRef, useContext, useReducer, useMemo, useCallback, Fragment } = React;
          </script>

          <script type="text/babel">
            window.addEventListener('error', function(e) {
              const overlay = document.getElementById('error-overlay');
              if(overlay && e.message) {
                overlay.style.display = 'block';
                overlay.innerHTML = '<strong>Preview Error:</strong>\\n\\n' + e.message;
              }
            });

            try {
              // Inject the cleaned code
              ${cleanJs}
              
              const root = ReactDOM.createRoot(document.getElementById('root'));
              
              if (typeof ${mainComponentName} !== 'undefined') {
                root.render(<${mainComponentName} />);
              } else if (typeof App !== 'undefined') {
                root.render(<App />);
              } else {
                const possibleComponents = Object.keys(window).filter(k => /^[A-Z]/.test(k) && typeof window[k] === 'function');
                if (possibleComponents.length > 0) {
                  const Comp = window[possibleComponents[0]];
                  root.render(<Comp />);
                } else {
                  throw new Error("Could not find a React component to render.");
                }
              }
            } catch (err) {
              const overlay = document.getElementById('error-overlay');
              overlay.style.display = 'block';
              overlay.innerHTML = '<strong>Execution Error:</strong>\\n\\n' + err.message;
            }
          </script>
        </body>
      </html>
    `;
  };

  return (
    <aside
      ref={sidebarRef}
      style={{ width: `${panelWidth}px` }}
      className="relative flex h-full shrink-0 flex-col border-l border-white/[0.08] bg-[#0b0d12]"
    >
      {/* ✅ SLIDER HANDLE */}
      <div
        onMouseDown={() => setIsDragging(true)}
        className={`absolute left-0 top-0 z-50 h-full w-1.5 cursor-col-resize transition-colors hover:bg-indigo-500/50 ${
          isDragging ? "bg-indigo-500/50" : "bg-transparent"
        }`}
      />

      {/* Header */}
      <div className="flex h-[60px] shrink-0 items-center justify-between border-b border-white/[0.06] px-4">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-sm font-medium text-white">
            <FiLayers className="text-indigo-400" /> Artifacts
          </p>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => dispatch(toggleArtifactPanelMinimized())}
            className="rounded-md p-1.5 text-slate-400 transition hover:bg-white/[0.06] hover:text-white"
            title="Minimize"
          >
            <FiMinus size={16} />
          </button>
          <button
            type="button"
            onClick={() => dispatch(closeArtifactPanel())}
            className="rounded-md p-1.5 text-slate-400 transition hover:bg-rose-500/20 hover:text-rose-400"
            title="Close"
          >
            <FiX size={16} />
          </button>
        </div>
      </div>

      {/* Empty state */}
      {!artifact ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/[0.04]">
            <FiLayers size={20} className="text-slate-600" />
          </div>
          <p className="text-xs text-slate-500">No artifacts generated yet</p>
        </div>
      ) : (
        <>
          {/* Artifact Picker (if multiple) */}
          {artifacts.length > 1 && (
            <div className="border-b border-white/[0.06] p-2 shrink-0 bg-[#0d0f14]">
              <div className="flex overflow-x-auto gap-1 pb-1">
                {artifacts.map((a, i) => (
                  <button
                    key={a.id || i}
                    type="button"
                    onClick={() => {
                      setActiveArtifactIndex(i);
                      setActiveFileIndex(0);
                    }}
                    className={`flex shrink-0 items-center gap-2 rounded-md px-3 py-1.5 text-xs transition ${
                      i === activeArtifactIndex
                        ? "bg-indigo-500/20 text-indigo-300"
                        : "text-slate-500 hover:bg-white/[0.04] hover:text-slate-300"
                    }`}
                  >
                    <span className="truncate max-w-[120px]">
                      {a.title || `Artifact ${i + 1}`}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* File Tabs & View Switcher */}
          <div className="flex shrink-0 items-center justify-between border-b border-white/[0.06] bg-[#0d0f14] pr-2">
            <div className="flex overflow-x-auto">
              {files.map((f, i) => (
                <button
                  key={f.filename || i}
                  type="button"
                  onClick={() => setActiveFileIndex(i)}
                  className={`group flex items-center gap-2 border-r border-white/[0.06] px-4 py-2.5 text-xs transition ${
                    i === activeFileIndex
                      ? "bg-[#0a0c10] text-white border-t-2 border-t-indigo-500"
                      : "text-slate-500 hover:bg-white/[0.02] hover:text-slate-300 border-t-2 border-t-transparent"
                  }`}
                >
                  <FiFile
                    size={12}
                    className={i === activeFileIndex ? "text-indigo-400" : "text-slate-600"}
                  />
                  <span className="max-w-[120px] truncate">
                    {f.filename?.split("/").pop() || `file-${i}`}
                  </span>
                </button>
              ))}
            </div>

            {/* ✅ Code/Preview Switch */}
            <div className="flex items-center bg-[#11141b] rounded-lg p-1 ml-2 shrink-0">
              <button
                onClick={() => setActiveView("code")}
                className={`flex items-center gap-1 px-2 py-1 text-[11px] rounded-md transition ${
                  activeView === "code" ? "bg-white/10 text-white" : "text-slate-500 hover:text-slate-300"
                }`}
              >
                <FiCode size={12} /> Code
              </button>
              <button
                onClick={() => setActiveView("preview")}
                className={`flex items-center gap-1 px-2 py-1 text-[11px] rounded-md transition ${
                  activeView === "preview" ? "bg-white/10 text-white" : "text-slate-500 hover:text-slate-300"
                }`}
              >
                <FiPlay size={12} /> Preview
              </button>
            </div>
          </div>

          {/* Main View Area */}
          <div className="flex flex-1 flex-col overflow-hidden bg-[#0a0c10]">
            {file ? (
              <>
                {/* File Actions Bar */}
                <div className="flex items-center justify-between bg-[#0a0c10] px-4 py-2 border-b border-white/[0.04]">
                  <span className="text-[11px] font-mono text-slate-500">
                    {file.filename}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] text-slate-400 transition hover:bg-white/[0.06] hover:text-white"
                    >
                      {copied ? (
                        <>
                          <FiCheck size={12} className="text-emerald-400" />
                          <span className="text-emerald-400">Copied!</span>
                        </>
                      ) : (
                        <>
                          <FiCopy size={12} />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                    <div className="h-3 w-px bg-white/[0.1] mx-1" />
                    <button
                      type="button"
                      onClick={handleDownload}
                      className="rounded-md p-1 text-slate-400 transition hover:bg-white/[0.06] hover:text-white"
                      title="Download file"
                    >
                      <FiDownload size={14} />
                    </button>
                  </div>
                </div>

                {/* Display Code or Preview */}
                <div className="flex-1 overflow-auto">
                  {activeView === "code" ? (
                    <SyntaxHighlighter
                      language={file.language || "javascript"}
                      style={vscDarkPlus}
                      showLineNumbers={true}
                      wrapLines={true}
                      customStyle={{
                        margin: 0,
                        padding: "1rem",
                        background: "transparent",
                        fontSize: "12px",
                        lineHeight: "1.6",
                      }}
                      lineNumberStyle={{
                        minWidth: "2.5em",
                        paddingRight: "1em",
                        color: "#4b5563",
                        textAlign: "right",
                      }}
                    >
                      {code}
                    </SyntaxHighlighter>
                  ) : (
                    <iframe
                      title="Artifact Preview"
                      srcDoc={generatePreviewHTML()}
                      sandbox="allow-scripts allow-same-origin"
                      className="h-full w-full bg-white"
                    />
                  )}
                </div>
              </>
            ) : (
              <div className="flex flex-1 items-center justify-center px-6 text-center text-xs text-slate-600">
                No files in this artifact.
              </div>
            )}
          </div>
        </>
      )}
    </aside>
  );
}