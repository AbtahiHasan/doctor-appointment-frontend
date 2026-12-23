export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  avatar_url: string | null;
  role: string;
  is_verified: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

function formatDetails(details: unknown): string | undefined {
  if (Array.isArray(details)) {
    const issues = details
      .map((d) =>
        typeof d === "object" && d !== null && "message" in d
          ? String((d as { message: unknown }).message)
          : null,
      )
      .filter(Boolean);
    return issues.length ? issues.join(", ") : undefined;
  }
  return typeof details === "string" ? details : undefined;
}

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...init.headers,
    },
  });

  if (res.status === 204) {
    return undefined as T;
  }

  const body = (await res.json().catch(() => null)) as
    | (ApiResponse<T> & { details?: unknown })
    | null;

  if (!res.ok || !body?.success) {
    const detailMessage = formatDetails(body?.details);
    throw new ApiError(
      res.status,
      detailMessage ?? body?.message ?? "Something went wrong",
      body?.details,
    );
  }

  return body.data;
}

export function googleSignInUrl(): string {
  return `${API_URL}/auth/google`;
}
