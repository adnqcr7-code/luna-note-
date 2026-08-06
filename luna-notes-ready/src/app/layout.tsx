import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Luna Notes",
  description: "A quiet place to think — notes, links, and mind maps.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full h-full">{children}</body>
    </html>
  );
}
