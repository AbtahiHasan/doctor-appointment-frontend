"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  API_URL,
  parseApiResponse,
  parsePaginatedResponse,
  type Appointment,
  type AppNotification,
  type DoctorProfile,
  type DoctorSlot,
  type PatientProfile,
  type Specialization,
} from "@/lib/api";
import type { PatientProfileInput } from "@/lib/schemas/booking";
import type {
  ChangePasswordPayload,
  UpdateAccountInput,
} from "@/lib/schemas/profile";
import type { UserProfile } from "@/lib/api";
import { ME_QUERY_KEY } from "./use-auth";

const JSON_HEADERS = { "Content-Type": "application/json" } as const;

export function useSpecializations() {
  return useQuery({
    queryKey: ["specializations"],
    queryFn: async ({ signal }) =>
      parseApiResponse<Specialization[]>(
        await fetch(`${API_URL}/specializations`, {
          credentials: "include",
          signal,
        }),
      ),
  });
}

export interface DoctorListParams {
  specialization_id?: string;
  q?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

export function useDoctors(params: DoctorListParams = {}) {
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== "") as [string, string][],
  ).toString();
  return useQuery({
    queryKey: ["doctors", params],
    queryFn: async ({ signal }) =>
      parsePaginatedResponse<DoctorProfile>(
        await fetch(`${API_URL}/doctors${qs ? `?${qs}` : ""}`, {
          credentials: "include",
          signal,
        }),
      ),
  });
}

export function useDoctorSlots(doctorId?: string, date?: string) {
  return useQuery({
    queryKey: ["doctor-slots", doctorId ?? "", date ?? ""],
    queryFn: async ({ signal }) =>
      parseApiResponse<DoctorSlot[]>(
        await fetch(`${API_URL}/doctors/${doctorId}/slots?date=${date}`, {
          credentials: "include",
          signal,
        }),
      ),
    enabled: Boolean(doctorId && date),
  });
}

export interface MyAppointmentsParams {
  status?: string;
  q?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

export function useMyAppointments(params: MyAppointmentsParams = {}) {
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== "") as [string, string][],
  ).toString();
  return useQuery({
    queryKey: ["my-appointments", params],
    queryFn: async ({ signal }) =>
      parsePaginatedResponse<Appointment>(
        await fetch(`${API_URL}/appointments/me${qs ? `?${qs}` : ""}`, {
          credentials: "include",
          signal,
        }),
      ),
  });
}

export function useCreateAppointment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { slot_id: string; reason?: string }) =>
      parseApiResponse<Appointment>(
        await fetch(`${API_URL}/appointments`, {
          method: "POST",
          credentials: "include",
          headers: JSON_HEADERS,
          body: JSON.stringify({
            slot_id: payload.slot_id,
            reason: payload.reason,
          }),
        }),
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["my-appointments"] });
      void queryClient.invalidateQueries({ queryKey: ["doctor-slots"] });
    },
  });
}

export function useCancelAppointment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      reason,
    }: {
      id: string;
      reason?: string;
    }) =>
      parseApiResponse<Appointment>(
        await fetch(`${API_URL}/appointments/${id}/cancel`, {
          method: "PATCH",
          credentials: "include",
          headers: JSON_HEADERS,
          body: JSON.stringify(
            reason ? { cancellation_reason: reason } : {},
          ),
        }),
      ),
    onSuccess: (appointment) => {
      queryClient.setQueryData(["appointment", appointment.id], appointment);
      void queryClient.invalidateQueries({ queryKey: ["my-appointments"] });
      void queryClient.invalidateQueries({ queryKey: ["doctor-slots"] });
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}

export function useDeleteAppointment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) =>
      parseApiResponse<void>(
        await fetch(`${API_URL}/appointments/${id}`, {
          method: "DELETE",
          credentials: "include",
        }),
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["my-appointments"] });
      void queryClient.invalidateQueries({ queryKey: ["doctor-slots"] });
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}

export function useAppointment(id?: string) {
  return useQuery({
    queryKey: ["appointment", id ?? ""],
    queryFn: async ({ signal }) =>
      parseApiResponse<Appointment>(
        await fetch(`${API_URL}/appointments/${id}`, {
          credentials: "include",
          signal,
        }),
      ),
    enabled: Boolean(id),
  });
}

export function useNotifications() {
  return useQuery({
    queryKey: ["notifications"],
    queryFn: async ({ signal }) =>
      parseApiResponse<AppNotification[]>(
        await fetch(`${API_URL}/notifications/me`, {
          credentials: "include",
          signal,
        }),
      ),
    staleTime: 30_000,
  });
}

export function useUnreadNotificationCount(enabled = true) {
  return useQuery({
    queryKey: ["notifications", "unread-count"],
    queryFn: async ({ signal }) =>
      parseApiResponse<number>(
        await fetch(`${API_URL}/notifications/me/unread-count`, {
          credentials: "include",
          signal,
        }),
      ),
    enabled,
    staleTime: 30_000,
    refetchInterval: 60_000,
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (notificationId: string) =>
      parseApiResponse<AppNotification>(
        await fetch(`${API_URL}/notifications/${notificationId}/read`, {
          method: "PATCH",
          credentials: "include",
          headers: JSON_HEADERS,
        }),
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () =>
      parseApiResponse<{ updated: number }>(
        await fetch(`${API_URL}/notifications/me/read-all`, {
          method: "PATCH",
          credentials: "include",
          headers: JSON_HEADERS,
        }),
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}

export function usePatientProfile() {
  return useQuery({
    queryKey: ["patient-profile"],
    queryFn: async ({ signal }) =>
      parseApiResponse<PatientProfile>(
        await fetch(`${API_URL}/patients/me`, {
          credentials: "include",
          signal,
        }),
      ),
  });
}

export function useUpdatePatientProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: PatientProfileInput) =>
      parseApiResponse<PatientProfile>(
        await fetch(`${API_URL}/patients/me`, {
          method: "PATCH",
          credentials: "include",
          headers: JSON_HEADERS,
          body: JSON.stringify({
            ...(payload.date_of_birth
              ? { date_of_birth: payload.date_of_birth }
              : {}),
            ...(payload.address ? { address: payload.address } : {}),
          }),
        }),
      ),
    onSuccess: (profile) => {
      queryClient.setQueryData(["patient-profile"], profile);
      queryClient.setQueryData(ME_QUERY_KEY, profile.user);
    },
  });
}

export function useUpdateAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: UpdateAccountInput) =>
      parseApiResponse<UserProfile>(
        await fetch(`${API_URL}/users/me`, {
          method: "PATCH",
          credentials: "include",
          headers: JSON_HEADERS,
          body: JSON.stringify({
            name: payload.name,
            email: payload.email,
            phone: payload.phone ? payload.phone : null,
            avatar_url: payload.avatar_url ?? null,
          }),
        }),
      ),
    onSuccess: (user) => {
      queryClient.setQueryData(ME_QUERY_KEY, user);
      void queryClient.invalidateQueries({ queryKey: ["patient-profile"] });
    },
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: async (payload: ChangePasswordPayload) =>
      parseApiResponse<UserProfile>(
        await fetch(`${API_URL}/auth/change-password`, {
          method: "POST",
          credentials: "include",
          headers: JSON_HEADERS,
          body: JSON.stringify(payload),
        }),
      ),
  });
}
