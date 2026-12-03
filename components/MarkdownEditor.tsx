"use client";

import { useState, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

const DEFAULT_MARKDOWN = `# Welcome to Markdown to PDF

Write your markdown on the **left**, see the preview on the **right**, and download it as a PDF.

---

## Features

- ✅ Live preview
- ✅ GitHub Flavored Markdown (tables, strikethrough, etc.)
- ✅ One-click PDF download
- ✅ Code blocks with syntax highlighting

## Example Table

| Name       | Role       | Status  |
|------------|------------|---------|
| Alice      | Developer  | Active  |
| Bob        | Designer   | Active  |
| Charlie    | Manager    | Away    |

## Code Example

\`\`\`javascript
function greet(name) {
  return \`Hello, \${name}!\`;
}
console.log(greet("World"));
\`\`\`

> **Tip:** You can paste any markdown content here and download it as a PDF instantly.

## Lists

1. First item
2. Second item
3. Third item

- Bullet one
- Bullet two
  - Nested bullet
`;

export default function MarkdownEditor() {
  const [markdown, setMarkdown] = useState(DEFAULT_MARKDOWN);
  const [loading, setLoading] = useState(false);
  const [fileName, setFileName] = useState("document");
  const previewRef = useRef<HTMLDivElement>(null);

  const downloadPDF = async () => {
    if (!previewRef.current) return;
    setLoading(true);

    try {
      const element = previewRef.current;

      // Temporarily expand to full height for capture
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        scrollY: 0,
        windowHeight: element.scrollHeight,
        height: element.scrollHeight,
      });

      // A4 dimensions in mm
      const pdfWidth = 210;
      const pdfHeight = 297;
      const margin = 15;
      const contentWidth = pdfWidth - margin * 2;

      const imgWidthPx = canvas.width;
      const imgHeightPx = canvas.height;

      // Scale image to fit content width
      const scale = contentWidth / (imgWidthPx * 0.264583); // px to mm
      const imgHeightMm = imgHeightPx * 0.264583 * scale;

      const pdf = new jsPDF("p", "mm", "a4");

      let yOffset = margin;
      let remainingHeight = imgHeightMm;
      const pageContentHeight = pdfHeight - margin * 2;

      // Slice image across multiple pages if needed
      let page = 0;
      while (remainingHeight > 0) {
        if (page > 0) {
          pdf.addPage();
          yOffset = margin;
        }

        const sliceHeightMm = Math.min(remainingHeight, pageContentHeight);
        const sliceHeightPx = (sliceHeightMm / imgHeightMm) * imgHeightPx;
        const sliceStartPx = page * (pageContentHeight / imgHeightMm) * imgHeightPx;

        // Create a slice canvas
        const sliceCanvas = document.createElement("canvas");
        sliceCanvas.width = imgWidthPx;
        sliceCanvas.height = sliceHeightPx;
        const ctx = sliceCanvas.getContext("2d")!;
        ctx.drawImage(
          canvas,
          0,
          sliceStartPx,
          imgWidthPx,
          sliceHeightPx,
          0,
          0,
          imgWidthPx,
          sliceHeightPx
        );

        const sliceData = sliceCanvas.toDataURL("image/png");
        pdf.addImage(sliceData, "PNG", margin, yOffset, contentWidth, sliceHeightMm);

        remainingHeight -= pageContentHeight;
        page++;
      }

      pdf.save(`${fileName || "document"}.pdf`);
    } catch (err) {
      console.error("PDF generation failed:", err);
      alert("Failed to generate PDF. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const clearEditor = () => {
    if (confirm("Clear the editor? This cannot be undone.")) {
      setMarkdown("");
    }
  };

  const wordCount = markdown.trim().split(/\s+/).filter(Boolean).length;
  const charCount = markdown.length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm px-6 py-4 flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-indigo-600 rounded-lg flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Markdown to PDF</h1>
            <p className="text-xs text-gray-500">Write · Preview · Download</p>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {/* File name input */}
          <div className="flex items-center gap-2 bg-gray-100 rounded-lg px-3 py-2">
            <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
            <input
              type="text"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              placeholder="filename"
              className="bg-transparent text-sm text-gray-700 outline-none w-32"
            />
            <span className="text-xs text-gray-400">.pdf</span>
          </div>

          <button
            onClick={clearEditor}
            className="px-4 py-2 text-sm text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Clear
          </button>

          <button
            onClick={downloadPDF}
            disabled={loading || !markdown.trim()}
            className="flex items-center gap-2 px-5 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
          >
            {loading ? (
              <>
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                Generating…
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download PDF
              </>
            )}
          </button>
        </div>
      </header>

      {/* Stats bar */}
      <div className="bg-gray-50 border-b border-gray-200 px-6 py-1.5 flex gap-6 text-xs text-gray-500">
        <span>{wordCount} words</span>
        <span>{charCount} characters</span>
        <span>{markdown.split("\n").length} lines</span>
      </div>

      {/* Editor + Preview */}
      <div className="flex flex-1 overflow-hidden" style={{ height: "calc(100vh - 110px)" }}>
        {/* Editor pane */}
        <div className="w-1/2 flex flex-col border-r border-gray-200">
          <div className="bg-white border-b border-gray-200 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-gray-500 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-400 inline-block"></span>
            Markdown Editor
          </div>
          <textarea
            value={markdown}
            onChange={(e) => setMarkdown(e.target.value)}
            className="flex-1 p-5 font-mono text-sm text-gray-800 bg-white resize-none outline-none leading-relaxed"
            placeholder="Type your markdown here..."
            spellCheck={false}
          />
        </div>

        {/* Preview pane */}
        <div className="w-1/2 flex flex-col overflow-hidden">
          <div className="bg-white border-b border-gray-200 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-gray-500 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-indigo-400 inline-block"></span>
            Live Preview
          </div>
          <div className="flex-1 overflow-y-auto bg-white">
            <div
              ref={previewRef}
              className="markdown-preview p-8 max-w-none bg-white"
              style={{ minHeight: "100%" }}
            >
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {markdown}
              </ReactMarkdown>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
