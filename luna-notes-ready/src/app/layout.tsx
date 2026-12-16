import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Luna Notes — notes, links, and mind maps",
  description:
    "A quiet place to think. Local-first notes with wiki-links, a block editor, freehand drawing, and an interactive mind map — no account, everything stays in your browser.",
  icons: { icon: "/logo.svg" },
  openGraph: {
    title: "Luna Notes",
    description: "A quiet place to think — notes, links, and mind maps.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full h-full">{children}</body>
    </html>
  );
}
