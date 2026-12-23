"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch, type UserProfile } from "@/lib/api";
import type { LoginInput, RegisterInput } from "@/lib/schemas/auth";

export const ME_QUERY_KEY = ["me"] as const;

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: LoginInput) =>
      apiFetch<UserProfile>("/auth/login", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    onSuccess: (user) => {
      queryClient.setQueryData(ME_QUERY_KEY, user);
    },
  });
}

export function useRegister() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ phone, ...rest }: RegisterInput) =>
      apiFetch<UserProfile>("/auth/register", {
        method: "POST",
        body: JSON.stringify({ ...rest, ...(phone ? { phone } : {}) }),
      }),
    onSuccess: (user) => {
      queryClient.setQueryData(ME_QUERY_KEY, user);
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => apiFetch<void>("/auth/logout", { method: "POST" }),
    onSettled: () => {
      queryClient.removeQueries({ queryKey: ME_QUERY_KEY });
    },
  });
}
