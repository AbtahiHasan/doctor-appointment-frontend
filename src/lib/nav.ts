/** Login URL that returns the visitor to `path` after signing in. */
export function loginHref(path: string): string {
  if (!path.startsWith("/")) return "/login";
  return `/login?next=${encodeURIComponent(path)}`;
}
