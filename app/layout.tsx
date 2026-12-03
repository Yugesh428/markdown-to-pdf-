import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DevTools — Markdown to PDF & Code Explainer",
  description: "Convert Markdown to PDF and explain any code in plain English",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
