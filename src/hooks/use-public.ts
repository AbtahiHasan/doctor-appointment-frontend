"use client";

import { useQuery } from "@tanstack/react-query";
import {
  API_URL,
  parseApiResponse,
  parsePaginatedResponse,
  type Paginated,
  type PublicDoctorDetail,
  type PublicDoctorSummary,
  type PublicSpecialization,
  type PublicStats,
} from "@/lib/api";

export interface PublicDoctorListParams {
  specialization_id?: string;
  q?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

function toQueryString(params: PublicDoctorListParams) {
  const entries = Object.entries(params).filter(
    ([, value]) => value !== undefined && value !== "",
  ) as [string, string][];
  const qs = new URLSearchParams(entries).toString();
  return qs ? `?${qs}` : "";
}

export function usePublicStats() {
  return useQuery({
    queryKey: ["public", "stats"],
    queryFn: async ({ signal }) =>
      parseApiResponse<PublicStats>(
        await fetch(`${API_URL}/public/stats`, { signal }),
      ),
    staleTime: 5 * 60_000,
  });
}

export function usePublicSpecializations() {
  return useQuery({
    queryKey: ["public", "specializations"],
    queryFn: async ({ signal }) =>
      parseApiResponse<PublicSpecialization[]>(
        await fetch(`${API_URL}/public/specializations`, { signal }),
      ),
    staleTime: 5 * 60_000,
  });
}

export function usePublicDoctors(params: PublicDoctorListParams = {}) {
  return useQuery({
    queryKey: ["public", "doctors", params],
    queryFn: async ({ signal }): Promise<Paginated<PublicDoctorSummary>> =>
      parsePaginatedResponse<PublicDoctorSummary>(
        await fetch(
          `${API_URL}/public/doctors${toQueryString(params)}`,
          { signal },
        ),
      ),
    placeholderData: (previous) => previous,
  });
}

export function usePublicDoctor(id?: string) {
  return useQuery({
    queryKey: ["public", "doctor", id ?? ""],
    queryFn: async ({ signal }) =>
      parseApiResponse<PublicDoctorDetail>(
        await fetch(`${API_URL}/public/doctors/${id}`, { signal }),
      ),
    enabled: Boolean(id),
  });
}
