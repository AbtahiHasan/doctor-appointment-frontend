"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  API_URL,
  parseApiResponse,
  type AuthSession,
  type UserProfile,
} from "@/lib/api";
import { authFetch } from "@/lib/auth-fetch";
import type { LoginInput, RegisterInput } from "@/lib/schemas/auth";
import { clearTokens, getRefreshToken, setTokens } from "@/lib/tokens";

export const ME_QUERY_KEY = ["me"] as const;

/** Current session user; resolves to an error for guests (retry disabled). */
export function useMe() {
  return useQuery({
    queryKey: ME_QUERY_KEY,
    queryFn: async ({ signal }) =>
      parseApiResponse<UserProfile>(
        await authFetch(`${API_URL}/auth/me`, { signal }),
      ),
    retry: false,
    staleTime: 60_000,
    // Tokens live in localStorage, so only the browser can authenticate.
    enabled: typeof window !== "undefined",
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: LoginInput) => {
      const session = await parseApiResponse<AuthSession>(
        await fetch(`${API_URL}/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }),
      );
      setTokens(session.tokens);
      return session.user;
    },
    onSuccess: (user) => {
      queryClient.setQueryData(ME_QUERY_KEY, user);
    },
  });
}

export function useRegister() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ phone, ...rest }: RegisterInput) => {
      const session = await parseApiResponse<AuthSession>(
        await fetch(`${API_URL}/auth/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...rest, ...(phone ? { phone } : {}) }),
        }),
      );
      setTokens(session.tokens);
      return session.user;
    },
    onSuccess: (user) => {
      queryClient.setQueryData(ME_QUERY_KEY, user);
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const refreshToken = getRefreshToken();
      // Plain fetch: logout is unauthenticated and must revoke the exact token
      // we hold, not a rotated one.
      await parseApiResponse<void>(
        await fetch(`${API_URL}/auth/logout`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(refreshToken ? { refreshToken } : {}),
        }),
      );
    },
    onSettled: () => {
      clearTokens();
      queryClient.removeQueries({ queryKey: ME_QUERY_KEY });
    },
  });
}
