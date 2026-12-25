// Pages and APIs that need an account. A visitor with none gets a hidden guest account here,
// so nobody sees a sign-in page. Other pages (home, case list, crawlers) never create one.
const GUEST_PATHS = [/^\/case\//, /^\/history(\/|$)/, /^\/progress(\/|$)/, /^\/api\/sessions(\/|$)/];

export function needsGuest(pathname: string): boolean {
  return GUEST_PATHS.some((p) => p.test(pathname));
}
