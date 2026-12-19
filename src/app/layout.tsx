import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Apexa - AI Resume Analyzer",
  description:
    "Review your resume against a job role, see a transparent score and get concrete improvements.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
