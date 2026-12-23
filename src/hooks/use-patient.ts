"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  API_URL,
  parseApiResponse,
  type Appointment,
  type DoctorProfile,
  type DoctorSlot,
  type PatientProfile,
  type Specialization,
} from "@/lib/api";
import type {
  BookAppointmentInput,
  PatientProfileInput,
} from "@/lib/schemas/booking";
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

export function useDoctors(specializationId?: string) {
  const qs = specializationId ? `?specialization_id=${specializationId}` : "";
  return useQuery({
    queryKey: ["doctors", specializationId ?? "all"],
    queryFn: async ({ signal }) =>
      parseApiResponse<DoctorProfile[]>(
        await fetch(`${API_URL}/doctors${qs}`, {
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

export function useMyAppointments() {
  return useQuery({
    queryKey: ["my-appointments"],
    queryFn: async ({ signal }) =>
      parseApiResponse<Appointment[]>(
        await fetch(`${API_URL}/appointments/me`, {
          credentials: "include",
          signal,
        }),
      ),
  });
}

export function useCreateAppointment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: BookAppointmentInput) =>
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
    mutationFn: async (appointmentId: string) =>
      parseApiResponse<Appointment>(
        await fetch(`${API_URL}/appointments/${appointmentId}/cancel`, {
          method: "PATCH",
          credentials: "include",
          headers: JSON_HEADERS,
          body: JSON.stringify({}),
        }),
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["my-appointments"] });
      void queryClient.invalidateQueries({ queryKey: ["doctor-slots"] });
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
