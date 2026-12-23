"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { API_URL, parseApiResponse, type UserProfile } from "@/lib/api";
import type { LoginInput, RegisterInput } from "@/lib/schemas/auth";

export const ME_QUERY_KEY = ["me"] as const;

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: LoginInput) =>
      parseApiResponse<UserProfile>(
        await fetch(`${API_URL}/auth/login`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }),
      ),
    onSuccess: (user) => {
      queryClient.setQueryData(ME_QUERY_KEY, user);
    },
  });
}

export function useRegister() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ phone, ...rest }: RegisterInput) =>
      parseApiResponse<UserProfile>(
        await fetch(`${API_URL}/auth/register`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...rest, ...(phone ? { phone } : {}) }),
        }),
      ),
    onSuccess: (user) => {
      queryClient.setQueryData(ME_QUERY_KEY, user);
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () =>
      parseApiResponse<void>(
        await fetch(`${API_URL}/auth/logout`, {
          method: "POST",
          credentials: "include",
        }),
      ),
    onSettled: () => {
      queryClient.removeQueries({ queryKey: ME_QUERY_KEY });
    },
  });
}
