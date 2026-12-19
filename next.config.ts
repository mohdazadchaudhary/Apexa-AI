import type { NextConfig } from "next";

/**
 * Content-Security-Policy for production.
 * - Scripts/styles keep 'unsafe-inline' because Next.js injects inline
 *   bootstrap scripts and the A4 preview uses an inline <style>; a nonce
 *   based policy is the documented next step.
 * - Connections are limited to this origin and Supabase (API, Auth, Realtime).
 * - Gemini and GitHub are called server-side only, so they are not listed.
 */
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.supabase.co",
  "font-src 'self' data:",
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  async headers() {
    const headers = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      // HTTPS-only for a year; the app is served over HTTPS in every environment that uses it.
      { key: "Strict-Transport-Security", value: "max-age=31536000" },
    ];
    // CSP only in production builds: the dev server needs eval/HMR sources.
    if (process.env.NODE_ENV === "production") {
      headers.push({ key: "Content-Security-Policy", value: CSP });
    }
    return [{ source: "/(.*)", headers }];
  },
};

export default nextConfig;
