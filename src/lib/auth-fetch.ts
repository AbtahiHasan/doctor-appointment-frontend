import { API_URL } from "@/lib/api";
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  setTokens,
} from "@/lib/tokens";

const PROTECTED_PREFIXES = ["/dashboard", "/doctor", "/admin"];

let refreshPromise: Promise<string | null> | null = null;

function isProtectedPath(): boolean {
  if (typeof window === "undefined") return false;
  return PROTECTED_PREFIXES.some((prefix) =>
    window.location.pathname.startsWith(prefix),
  );
}

function redirectToLogin(): void {
  if (typeof window === "undefined" || !isProtectedPath()) return;
  const next = `${window.location.pathname}${window.location.search}`;
  // Hard navigation via window is intentional here: this module has no access
  // to the router, and a full reload clears any stale in-memory query state.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign(`/login?next=${encodeURIComponent(next)}`);
}

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;

  try {
    const res = await fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) return null;

    const body = (await res.json()) as {
      data?: { tokens?: { accessToken?: string; refreshToken?: string } };
    };
    const tokens = body.data?.tokens;
    if (!tokens?.accessToken || !tokens.refreshToken) return null;

    setTokens({
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });
    return tokens.accessToken;
  } catch {
    return null;
  }
}

function send(input: RequestInfo | URL, init: RequestInit, token: string | null) {
  const headers = new Headers(init.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  return fetch(input, { ...init, headers });
}

/**
 * fetch() that attaches the stored bearer token and transparently refreshes it
 * once on a 401. Concurrent 401s share a single refresh request so token
 * rotation can't race. On refresh failure the session is cleared and users on
 * a protected page are sent to /login.
 */
export async function authFetch(
  input: RequestInfo | URL,
  init: RequestInit = {},
): Promise<Response> {
  const accessToken = getAccessToken();
  let res = await send(input, init, accessToken);
  if (res.status !== 401) return res;

  refreshPromise ??= refreshAccessToken().finally(() => {
    refreshPromise = null;
  });
  const refreshedToken = await refreshPromise;

  if (!refreshedToken) {
    clearTokens();
    redirectToLogin();
    return res;
  }

  res = await send(input, init, refreshedToken);
  return res;
}
