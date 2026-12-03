"use client";

import { useState } from "react";
import { explainCode } from "@/lib/explainCode";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const PLACEHOLDER = `// Paste any code here — JavaScript, Python, Java, C++, SQL, HTML, and more!

function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

console.log(fibonacci(10));`;

export default function CodeExplainer() {
  const [code, setCode] = useState("");
  const [result, setResult] = useState<ReturnType<typeof explainCode> | null>(null);

  const handleExplain = () => {
    if (!code.trim()) return;
    setResult(explainCode(code));
  };

  const reset = () => {
    setCode("");
    setResult(null);
  };

  const lineCount = code.split("\n").length;
  const charCount = code.length;

  return (
    <div className="flex flex-col" style={{ height: "calc(100vh - 57px)" }}>
      {/* Toolbar */}
      <div className="bg-white border-b border-gray-200 px-6 py-2 flex items-center justify-between flex-wrap gap-3">
        <div className="flex gap-6 text-xs text-gray-500">
          <span>{lineCount} lines</span>
          <span>{charCount} characters</span>
          {result && (
            <span className="text-violet-600 font-medium">
              Detected: {result.language}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          {result && (
            <button
              onClick={reset}
              className="text-xs text-gray-500 hover:text-gray-700 transition-colors"
            >
              ↺ Start over
            </button>
          )}
          <button
            onClick={handleExplain}
            disabled={!code.trim()}
            className="flex items-center gap-2 px-5 py-1.5 bg-violet-600 text-white text-xs font-semibold rounded-lg hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.347.347a3.5 3.5 0 00-1.03 2.47H9.657a3.5 3.5 0 00-1.03-2.47l-.347-.347z" />
            </svg>
            Explain Code
          </button>
        </div>
      </div>

      {/* Split pane */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left — code input */}
        <div className="w-1/2 flex flex-col border-r border-gray-200">
          <div className="bg-white border-b border-gray-200 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-gray-500 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-violet-400 inline-block"></span>
            Paste Your Code
          </div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder={PLACEHOLDER}
            spellCheck={false}
            className="flex-1 p-5 font-mono text-sm text-gray-800 bg-white resize-none outline-none leading-relaxed placeholder:text-gray-300"
          />
        </div>

        {/* Right — explanation */}
        <div className="w-1/2 flex flex-col overflow-hidden">
          <div className="bg-white border-b border-gray-200 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-gray-500 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-400 inline-block"></span>
            Explanation in Plain English
          </div>

          <div className="flex-1 overflow-y-auto bg-white">
            {/* Empty state */}
            {!result && (
              <div className="flex flex-col items-center justify-center h-full text-center px-10 text-gray-400">
                <svg className="w-14 h-14 mb-4 text-gray-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                </svg>
                <p className="text-sm font-medium">Paste any code on the left</p>
                <p className="text-xs mt-1 text-gray-300">
                  Works offline · No API key · Supports JS, Python, Java, C++, SQL, HTML & more
                </p>
              </div>
            )}

            {/* Result */}
            {result && (
              <div className="p-6 space-y-5">
                {/* Language badge + summary */}
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-violet-100 text-violet-700 whitespace-nowrap">
                    {result.language}
                  </span>
                  <div className="text-sm text-gray-700 leading-relaxed">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{result.summary}</ReactMarkdown>
                  </div>
                </div>

                {/* Step-by-step */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wide text-gray-400 mb-3">
                    What it does — step by step
                  </h3>
                  <div className="space-y-3">
                    {result.steps.map((step, i) => (
                      <div key={i} className="flex gap-3">
                        <span className="flex-shrink-0 w-5 h-5 rounded-full bg-violet-100 text-violet-600 text-xs font-bold flex items-center justify-center mt-0.5">
                          {i + 1}
                        </span>
                        <div className="text-sm text-gray-700 leading-relaxed markdown-preview">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>{step}</ReactMarkdown>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tips */}
                {result.tips.length > 0 && (
                  <div className="border-t border-gray-100 pt-4">
                    <h3 className="text-xs font-bold uppercase tracking-wide text-gray-400 mb-3">
                      💡 Good to know
                    </h3>
                    <div className="space-y-2">
                      {result.tips.map((tip, i) => (
                        <div key={i} className="flex gap-2 text-sm text-amber-800 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
                          <span className="flex-shrink-0">⚠️</span>
                          <div className="markdown-preview">
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>{tip}</ReactMarkdown>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
