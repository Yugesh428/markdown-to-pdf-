import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Markdown to PDF",
  description: "Convert Markdown to PDF and download it instantly",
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
