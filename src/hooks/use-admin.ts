"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  API_URL,
  parseApiResponse,
  parsePaginatedResponse,
  type AdminDoctor,
  type AdminPatient,
  type AdminPayment,
  type AdminStats,
  type AdminUser,
  type Appointment,
  type AppointmentStatus,
  type DoctorSlot,
  type Specialization,
} from "@/lib/api";

const JSON_HEADERS = { "Content-Type": "application/json" } as const;
const ADMIN_KEY = ["admin"] as const;

function toQuery(params: object): string {
  const entries = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== "")
    .map(([key, value]) => [key, String(value)]);
  const qs = new URLSearchParams(entries).toString();
  return qs ? `?${qs}` : "";
}

function invalidateAdmin(queryClient: ReturnType<typeof useQueryClient>) {
  void queryClient.invalidateQueries({ queryKey: ADMIN_KEY });
  void queryClient.invalidateQueries({ queryKey: ["specializations"] });
  void queryClient.invalidateQueries({ queryKey: ["public"] });
}

export function useAdminStats() {
  return useQuery({
    queryKey: [...ADMIN_KEY, "stats"],
    queryFn: async ({ signal }) =>
      parseApiResponse<AdminStats>(
        await fetch(`${API_URL}/admin/stats`, { credentials: "include", signal }),
      ),
    staleTime: 30_000,
  });
}

/* ------------------------------------------------------------------ */
/* Doctors                                                             */
/* ------------------------------------------------------------------ */

export interface AdminDoctorParams {
  q?: string;
  is_approved?: boolean;
  specialization_id?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

export function useAdminDoctors(params: AdminDoctorParams = {}) {
  return useQuery({
    queryKey: [...ADMIN_KEY, "doctors", params],
    queryFn: async ({ signal }) =>
      parsePaginatedResponse<AdminDoctor>(
        await fetch(`${API_URL}/admin/doctors${toQuery(params)}`, {
          credentials: "include",
          signal,
        }),
      ),
    placeholderData: (previous) => previous,
  });
}

export function useAdminDoctor(id?: string) {
  return useQuery({
    queryKey: [...ADMIN_KEY, "doctor", id ?? ""],
    queryFn: async ({ signal }) =>
      parseApiResponse<AdminDoctor>(
        await fetch(`${API_URL}/doctors/${id}`, { credentials: "include", signal }),
      ),
    enabled: Boolean(id),
  });
}

export function useUpdateDoctorApproval() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      is_approved,
    }: {
      id: string;
      is_approved: boolean;
    }) =>
      parseApiResponse<AdminDoctor>(
        await fetch(`${API_URL}/admin/doctors/${id}/approval`, {
          method: "PATCH",
          credentials: "include",
          headers: JSON_HEADERS,
          body: JSON.stringify({ is_approved }),
        }),
      ),
    onSuccess: (doctor) => {
      queryClient.setQueryData([...ADMIN_KEY, "doctor", doctor.id], doctor);
      invalidateAdmin(queryClient);
    },
  });
}

export interface CreateDoctorPayload {
  name: string;
  email: string;
  password: string;
  specialization_id: string;
  medical_license_number: string;
  qualification?: string;
  experience_years?: number;
  bio?: string;
  consultation_fee?: number;
  is_approved?: boolean;
}

export function useCreateDoctor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateDoctorPayload) =>
      parseApiResponse<{ id: string }>(
        await fetch(`${API_URL}/doctors`, {
          method: "POST",
          credentials: "include",
          headers: JSON_HEADERS,
          body: JSON.stringify(payload),
        }),
      ),
    onSuccess: () => invalidateAdmin(queryClient),
  });
}

export interface UpdateDoctorPayload {
  specialization_id?: string;
  medical_license_number?: string;
  qualification?: string;
  experience_years?: number;
  bio?: string;
  consultation_fee?: number;
}

export function useUpdateAdminDoctor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateDoctorPayload;
    }) =>
      parseApiResponse<AdminDoctor>(
        await fetch(`${API_URL}/admin/doctors/${id}`, {
          method: "PATCH",
          credentials: "include",
          headers: JSON_HEADERS,
          body: JSON.stringify(payload),
        }),
      ),
    onSuccess: (doctor) => {
      queryClient.setQueryData([...ADMIN_KEY, "doctor", doctor.id], doctor);
      invalidateAdmin(queryClient);
    },
  });
}

export function useDeleteAdminDoctor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) =>
      parseApiResponse<void>(
        await fetch(`${API_URL}/doctors/${id}`, {
          method: "DELETE",
          credentials: "include",
        }),
      ),
    onSuccess: () => invalidateAdmin(queryClient),
  });
}

export interface AdminGenerateSlotsPayload {
  start_date: string;
  end_date: string;
}export function useAdminGenerateSlots() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      doctorId,
      payload,
    }: {
      doctorId: string;
      payload: AdminGenerateSlotsPayload;
    }) =>
      parseApiResponse<{ created: number; doctor_id: string }>(
        await fetch(`${API_URL}/doctors/${doctorId}/slots/generate`, {
          method: "POST",
          credentials: "include",
          headers: JSON_HEADERS,
          body: JSON.stringify(payload),
        }),
      ),
    onSuccess: () => invalidateAdmin(queryClient),
  });
}

export function useAdminDoctorSlots(id?: string, date?: string) {
  return useQuery({
    queryKey: [...ADMIN_KEY, "doctor-slots", id ?? "", date ?? ""],
    queryFn: async ({ signal }) =>
      parseApiResponse<DoctorSlot[]>(
        await fetch(`${API_URL}/doctors/${id}/slots?date=${date}`, {
          credentials: "include",
          signal,
        }),
      ),
    enabled: Boolean(id && date),
  });
}

/* ------------------------------------------------------------------ */
/* Appointments                                                        */
/* ------------------------------------------------------------------ */

export interface AdminAppointmentParams {
  status?: AppointmentStatus;
  q?: string;
  from?: string;
  to?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

export function useAdminAppointments(params: AdminAppointmentParams = {}) {
  return useQuery({
    queryKey: [...ADMIN_KEY, "appointments", params],
    queryFn: async ({ signal }) =>
      parsePaginatedResponse<Appointment>(
        await fetch(`${API_URL}/admin/appointments${toQuery(params)}`, {
          credentials: "include",
          signal,
        }),
      ),
    placeholderData: (previous) => previous,
  });
}

export function useDeleteAdminAppointment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) =>
      parseApiResponse<void>(
        await fetch(`${API_URL}/admin/appointments/${id}`, {
          method: "DELETE",
          credentials: "include",
        }),
      ),
    onSuccess: () => invalidateAdmin(queryClient),
  });
}

/* ------------------------------------------------------------------ */
/* Payments                                                            */
/* ------------------------------------------------------------------ */

export interface AdminPaymentParams {
  status?: string;
  q?: string;
  from?: string;
  to?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

export function useAdminPayments(params: AdminPaymentParams = {}) {
  return useQuery({
    queryKey: [...ADMIN_KEY, "payments", params],
    queryFn: async ({ signal }) =>
      parsePaginatedResponse<AdminPayment>(
        await fetch(`${API_URL}/admin/payments${toQuery(params)}`, {
          credentials: "include",
          signal,
        }),
      ),
    placeholderData: (previous) => previous,
  });
}

/* ------------------------------------------------------------------ */
/* Patients & users                                                    */
/* ------------------------------------------------------------------ */

export interface AdminListParams {
  q?: string;
  page?: number;
  limit?: number;
}

export function useAdminPatients(params: AdminListParams = {}) {
  return useQuery({
    queryKey: [...ADMIN_KEY, "patients", params],
    queryFn: async ({ signal }) =>
      parsePaginatedResponse<AdminPatient>(
        await fetch(`${API_URL}/admin/patients${toQuery(params)}`, {
          credentials: "include",
          signal,
        }),
      ),
    placeholderData: (previous) => previous,
  });
}

export interface AdminUserParams extends AdminListParams {
  role?: string;
  is_active?: boolean;
}

export function useAdminUsers(params: AdminUserParams = {}) {
  return useQuery({
    queryKey: [...ADMIN_KEY, "users", params],
    queryFn: async ({ signal }) =>
      parsePaginatedResponse<AdminUser>(
        await fetch(`${API_URL}/admin/users${toQuery(params)}`, {
          credentials: "include",
          signal,
        }),
      ),
    placeholderData: (previous) => previous,
  });
}

export interface UpdateUserPayload {
  name?: string;
  email?: string;
  phone?: string | null;
  password?: string;
  role?: string;
  is_active?: boolean;
  date_of_birth?: string | null;
  address?: string | null;
  specialization_id?: string;
  medical_license_number?: string;
  qualification?: string | null;
  experience_years?: number;
  bio?: string | null;
  consultation_fee?: number;
  is_approved?: boolean;
}

export function useUpdateAdminUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateUserPayload;
    }) =>
      parseApiResponse<AdminUser>(
        await fetch(`${API_URL}/admin/users/${id}`, {
          method: "PATCH",
          credentials: "include",
          headers: JSON_HEADERS,
          body: JSON.stringify(payload),
        }),
      ),
    onSuccess: () => invalidateAdmin(queryClient),
  });
}

/* ------------------------------------------------------------------ */
/* Specializations                                                     */
/* ------------------------------------------------------------------ */

export function useAdminSpecializations() {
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

export function useCreateSpecialization() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { name: string; description?: string }) =>
      parseApiResponse<Specialization>(
        await fetch(`${API_URL}/specializations`, {
          method: "POST",
          credentials: "include",
          headers: JSON_HEADERS,
          body: JSON.stringify(payload),
        }),
      ),
    onSuccess: () => invalidateAdmin(queryClient),
  });
}

export function useUpdateSpecialization() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string;
      payload: { name?: string; description?: string };
    }) =>
      parseApiResponse<Specialization>(
        await fetch(`${API_URL}/specializations/${id}`, {
          method: "PATCH",
          credentials: "include",
          headers: JSON_HEADERS,
          body: JSON.stringify(payload),
        }),
      ),
    onSuccess: () => invalidateAdmin(queryClient),
  });
}

export function useDeleteSpecialization() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) =>
      parseApiResponse<void>(
        await fetch(`${API_URL}/specializations/${id}`, {
          method: "DELETE",
          credentials: "include",
        }),
      ),
    onSuccess: () => invalidateAdmin(queryClient),
  });
}
