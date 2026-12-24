"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import type { UserProfile } from "@/lib/api";
import { loginHref } from "@/lib/nav";
import { useMe } from "./use-auth";

/**
 * Client-side role gate for dashboard layouts. Tokens live in localStorage, so
 * the check has to happen in the browser rather than in proxy middleware.
 */
export function useRoleGuard(role: UserProfile["role"]): {
  user: UserProfile | null;
  ready: boolean;
} {
  const router = useRouter();
  const { data: user, isPending } = useMe();

  useEffect(() => {
    if (isPending) return;

    if (!user) {
      const next = `${window.location.pathname}${window.location.search}`;
      router.replace(loginHref(next));
      return;
    }
    if (user.role !== role) {
      router.replace("/");
    }
  }, [isPending, user, role, router]);

  return {
    user: user ?? null,
    ready: !isPending && Boolean(user) && user?.role === role,
  };
}
