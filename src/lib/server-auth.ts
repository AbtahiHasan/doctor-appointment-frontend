import { cookies } from "next/headers";
import { API_URL, type UserProfile } from "@/lib/api";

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
