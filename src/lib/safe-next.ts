const FALLBACK = "/history";
const PROBE = "http://livecase.invalid";

/**
 * Where to send someone after sign-in. Only paths inside this app are allowed:
 * anything that could resolve to another site ("//evil.com", "/\evil.com", tabs, full URLs) falls back.
 */
export function safeNext(next: string | null | undefined): string {
  if (!next || !next.startsWith("/") || /[\\\s]/.test(next)) return FALLBACK;
  try {
    const url = new URL(next, PROBE);
    if (url.origin !== PROBE) return FALLBACK;
    return url.pathname + url.search + url.hash;
  } catch {
    return FALLBACK;
  }
}
