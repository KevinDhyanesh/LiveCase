// Shown for a moment while the case loads. It also gives Next.js an instant shell for this route.
export default function Loading() {
  return (
    <div className="flex h-dvh items-center justify-center">
      <p className="font-mono text-sm text-muted-foreground">Loading case…</p>
    </div>
  );
}
