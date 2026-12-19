export default function AppLoading() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6" aria-busy="true" aria-label="Loading page">
      <div className="animate-pulse space-y-6">
        <div className="space-y-3">
          <div className="h-3 w-32 rounded bg-secondary" />
          <div className="h-8 w-72 max-w-full rounded bg-secondary" />
          <div className="h-3 w-full max-w-xl rounded bg-secondary" />
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <div className="h-44 rounded-xl border border-border bg-card" />
          <div className="h-44 rounded-xl border border-border bg-card" />
        </div>
        <div className="h-72 rounded-xl border border-border bg-card" />
      </div>
    </main>
  );
}
