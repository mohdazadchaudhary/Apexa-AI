import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";

import { MotionProvider } from "@/components/providers/motion-provider";

import "./globals.css";

const sans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-sans",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Apexa AI - AI Resume Analyzer",
  description:
    "Review your resume against a job role, see a transparent score, and get concrete, fact-grounded improvements.",
};

/** Applies the saved theme before first paint so there is no flash. */
const THEME_INIT = `try{var t=localStorage.getItem("theme"),r=document.documentElement;if(t==="light"){r.classList.add("light")}else if(t==="system"){var d=matchMedia("(prefers-color-scheme: dark)").matches;r.classList.toggle("dark",d);r.classList.toggle("light",!d)}else{r.classList.add("dark")}}catch(e){document.documentElement.classList.add("dark")}`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${mono.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
      </head>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased selection:bg-primary/15 selection:text-primary">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
