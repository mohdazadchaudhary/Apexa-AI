import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Apexa — AI Resume Analyzer",
  description:
    "Review your resume against a job role, see a transparent score, and get concrete, fact-grounded improvements.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background font-sans text-foreground antialiased selection:bg-primary/15 selection:text-primary">
        {children}
      </body>
    </html>
  );
}
