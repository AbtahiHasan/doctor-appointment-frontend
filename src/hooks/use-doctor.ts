"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  API_URL,
  parseApiResponse,
  parsePaginatedResponse,
  type Appointment,
  type AppointmentStatus,
  type DoctorAvailability,
  type DoctorProfile,
} from "@/lib/api";
import type {
  AvailabilityInput,
  DoctorProfileInput,
  GenerateSlotsInput,
} from "@/lib/schemas/doctor";

const JSON_HEADERS = { "Content-Type": "application/json" } as const;
const DOCTOR_APPOINTMENTS_KEY = ["doctor-appointments"] as const;

export function useMyDoctorProfile() {
  return useQuery({
    queryKey: ["my-doctor-profile"],
    queryFn: async ({ signal }) =>
      parseApiResponse<DoctorProfile>(
        await fetch(`${API_URL}/doctors/me`, {
          credentials: "include",
          signal,
        }),
      ),
  });
}

export function useUpdateDoctorProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: DoctorProfileInput) =>
      parseApiResponse<DoctorProfile>(
        await fetch(`${API_URL}/doctors/me`, {
          method: "PATCH",
          credentials: "include",
          headers: JSON_HEADERS,
          body: JSON.stringify(payload),
        }),
      ),
    onSuccess: (profile) => {
      queryClient.setQueryData(["my-doctor-profile"], profile);
    },
  });
}

export function useMyAvailability() {
  return useQuery({
    queryKey: ["my-availability"],
    queryFn: async ({ signal }) =>
      parseApiResponse<DoctorAvailability[]>(
        await fetch(`${API_URL}/doctors/me/availability`, {
          credentials: "include",
          signal,
        }),
      ),
  });
}

export function useCreateAvailability() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: AvailabilityInput) =>
      parseApiResponse<DoctorAvailability>(
        await fetch(`${API_URL}/doctors/me/availability`, {
          method: "POST",
          credentials: "include",
          headers: JSON_HEADERS,
          body: JSON.stringify(payload),
        }),
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["my-availability"] });
    },
  });
}

export function useDeleteAvailability() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) =>
      parseApiResponse<void>(
        await fetch(`${API_URL}/doctors/me/availability/${id}`, {
          method: "DELETE",
          credentials: "include",
        }),
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["my-availability"] });
    },
  });
}

export function useGenerateSlots() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      doctorId,
      payload,
    }: {
      doctorId: string;
      payload: GenerateSlotsInput;
    }) =>
      parseApiResponse<{ created: number; doctor_id: string }>(
        await fetch(`${API_URL}/doctors/${doctorId}/slots/generate`, {
          method: "POST",
          credentials: "include",
          headers: JSON_HEADERS,
          body: JSON.stringify(payload),
        }),
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["doctor-slots"] });
    },
  });
}

export interface DoctorAppointmentsParams {
  status?: AppointmentStatus;
  q?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

export function useDoctorAppointments(params: DoctorAppointmentsParams = {}) {
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== "") as [string, string][],
  ).toString();
  return useQuery({
    queryKey: [...DOCTOR_APPOINTMENTS_KEY, params],
    queryFn: async ({ signal }) =>
      parsePaginatedResponse<Appointment>(
        await fetch(`${API_URL}/appointments/doctor${qs ? `?${qs}` : ""}`, {
          credentials: "include",
          signal,
        }),
      ),
  });
}

function useAppointmentAction(
  action: "confirm" | "reject" | "complete" | "cancel",
  body?: (reason: string) => unknown,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { id: string; reason?: string }) =>
      parseApiResponse<Appointment>(
        await fetch(`${API_URL}/appointments/${input.id}/${action}`, {
          method: "PATCH",
          credentials: "include",
          headers: JSON_HEADERS,
          body: JSON.stringify(body ? body(input.reason ?? "") : {}),
        }),
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: DOCTOR_APPOINTMENTS_KEY,
      });
    },
  });
}

export function useConfirmAppointment() {
  return useAppointmentAction("confirm");
}

export function useCompleteAppointment() {
  return useAppointmentAction("complete");
}

export function useRejectAppointment() {
  return useAppointmentAction("reject", (reason) => ({
    rejection_reason: reason,
  }));
}

export function useDoctorCancelAppointment() {
  return useAppointmentAction("cancel", (reason) => ({
    cancellation_reason: reason || undefined,
  }));
}
