"use client";

/**
 * Application-level fallback, used when the root layout itself fails.
 * It must render its own <html>/<body> and cannot rely on app styles or
 * components, so the styling is intentionally inline and minimal.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0f0d14",
          color: "#f4f2f8",
          fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif",
          padding: 16,
        }}
      >
        <div
          style={{
            maxWidth: 420,
            width: "100%",
            border: "1px solid #2e2838",
            borderRadius: 16,
            background: "#17141f",
            padding: 28,
            textAlign: "center",
          }}
        >
          <p style={{ margin: 0, fontSize: 12, letterSpacing: "0.18em", color: "#a855f7" }}>
            APEXA AI
          </p>
          <h1 style={{ margin: "8px 0 0", fontSize: 22 }}>Something went wrong</h1>
          <p style={{ margin: "8px 0 0", fontSize: 14, color: "#b8b3c4" }}>
            The application could not start. Please reload the page.
          </p>
          {error.digest && (
            <p style={{ margin: "8px 0 0", fontSize: 11, color: "#8b8598" }}>
              Reference: {error.digest}
            </p>
          )}
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: 20,
              padding: "8px 16px",
              borderRadius: 8,
              border: 0,
              background: "#7c3aed",
              color: "#fff",
              fontSize: 14,
              cursor: "pointer",
            }}
          >
            Reload
          </button>
        </div>
      </body>
    </html>
  );
}
