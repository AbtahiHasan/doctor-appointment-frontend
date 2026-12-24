"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { ApiError, API_URL, getRoleHomePath, parseApiResponse, type AuthSession } from "@/lib/api";
import { setTokens } from "@/lib/tokens";

function safeNext(value: string | null): string | null {
  if (!value) return null;
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}

function GoogleCallback() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const code = searchParams.get("code");
    const next = safeNext(searchParams.get("next"));
    if (!code) {
      router.replace("/login?error=google_auth_failed");
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const session = await parseApiResponse<AuthSession>(
          await fetch(`${API_URL}/auth/google/exchange`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ code }),
          }),
        );
        if (cancelled) return;
        setTokens(session.tokens);
        router.replace(next ?? getRoleHomePath(session.user.role));
      } catch (err) {
        if (cancelled) return;
        setError(
          err instanceof ApiError
            ? err.message
            : "We couldn't complete Google sign-in. Please try again.",
        );
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [router, searchParams]);

  return (
    <div className="space-y-4 text-center">
      <h1 className="text-xl font-semibold tracking-tight">
        {error ? "Sign-in failed" : "Signing you in…"}
      </h1>
      <p className="text-sm text-muted-foreground">
        {error ?? "Hang tight while we finish your Google sign-in."}
      </p>
      {error && (
        <Link
          href="/login"
          className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Back to login
        </Link>
      )}
    </div>
  );
}

export default function GoogleCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="text-center text-sm text-muted-foreground">
          Signing you in…
        </div>
      }
    >
      <GoogleCallback />
    </Suspense>
  );
}
