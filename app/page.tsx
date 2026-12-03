"use client";

import { useState } from "react";
import MarkdownEditor from "@/components/MarkdownEditor";
import CodeExplainer from "@/components/CodeExplainer";

type Tab = "markdown" | "explainer";

export default function Home() {
  const [tab, setTab] = useState<Tab>("markdown");

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Top nav */}
      <header className="bg-white border-b border-gray-200 shadow-sm px-6 py-0 flex items-center gap-1">
        {/* Logo */}
        <div className="flex items-center gap-2 mr-6 py-3">
          <div className="w-7 h-7 bg-indigo-600 rounded-md flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <span className="font-bold text-gray-900 text-sm">DevTools</span>
        </div>

        {/* Tabs */}
        <button
          onClick={() => setTab("markdown")}
          className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
            tab === "markdown"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Markdown → PDF
        </button>

        <button
          onClick={() => setTab("explainer")}
          className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
            tab === "explainer"
              ? "border-violet-600 text-violet-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
          </svg>
          Code Explainer
          <span className="text-xs bg-violet-100 text-violet-600 px-1.5 py-0.5 rounded-full font-semibold">AI</span>
        </button>
      </header>

      {/* Content */}
      <main className="flex-1">
        {tab === "markdown" ? <MarkdownEditor /> : <CodeExplainer />}
      </main>
    </div>
  );
}
