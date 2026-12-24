import { cookies, headers } from "next/headers";
import { API_URL, type UserProfile } from "@/lib/api";

/**
 * The path the visitor is currently on, set by `src/proxy.ts`. Used to build
 * `?next=` when an expired session forces a re-login.
 */
export async function getCurrentPath(): Promise<string> {
  const headerStore = await headers();
  return headerStore.get("x-pathname") ?? "";
}

/** Login URL that returns the visitor to `path` after signing in. */
export function loginHref(path: string): string {
  if (!path.startsWith("/")) return "/login";
  return `/login?next=${encodeURIComponent(path)}`;
}

/** Server-side /auth/me using the incoming request cookies. */
export async function getMeServer(): Promise<UserProfile | null> {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore
    .getAll()
    .map((c) => `${c.name}=${c.value}`)
    .join("; ");
  if (!cookieHeader) return null;

  try {
    const res = await fetch(`${API_URL}/auth/me`, {
      headers: { Cookie: cookieHeader },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const body = (await res.json()) as { data: UserProfile };
    return body.data;
  } catch {
    return null;
  }
}
