import { NextResponse, type NextRequest } from "next/server";

const ACCESS_TOKEN_COOKIE = "access_token";

/**
 * Gate the role dashboards before they render.
 *
 * If the access-token cookie is missing we bounce to the login page and
 * remember the page the visitor was trying to reach as `?next=`, so the
 * login form can send them back after a successful sign-in.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasAccessToken = request.cookies.has(ACCESS_TOKEN_COOKIE);

  if (!hasAccessToken) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  // Let authenticated layouts know the current path in case the cookie has
  // expired server-side and they need to re-authenticate.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", `${pathname}${search}`);
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: ["/dashboard/:path*", "/doctor/:path*", "/admin/:path*"],
};
