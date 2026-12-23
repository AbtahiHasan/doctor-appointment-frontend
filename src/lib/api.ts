export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  avatar_url: string | null;
  role: string;
  is_verified: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

function formatDetails(details: unknown): string | undefined {
  if (Array.isArray(details)) {
    const issues = details
      .map((d) =>
        typeof d === "object" && d !== null && "message" in d
          ? String((d as { message: unknown }).message)
          : null,
      )
      .filter(Boolean);
    return issues.length ? issues.join(", ") : undefined;
  }
  return typeof details === "string" ? details : undefined;
}

/**
 * Unwraps the backend envelope ({ success, message, data }) from a fetch
 * Response already made by a TanStack Query queryFn/mutationFn.
 * Throws ApiError on failure; returns undefined for 204 responses.
 */
export async function parseApiResponse<T>(res: Response): Promise<T> {
  if (res.status === 204) {
    return undefined as T;
  }

  const body = (await res.json().catch(() => null)) as
    | (ApiResponse<T> & { details?: unknown })
    | null;

  if (!res.ok || !body?.success) {
    const detailMessage = formatDetails(body?.details);
    throw new ApiError(
      res.status,
      detailMessage ?? body?.message ?? "Something went wrong",
      body?.details,
    );
  }

  return body.data;
}

export interface Specialization {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
}

export interface DoctorUserSummary {
  id: string;
  name: string;
  email: string;
  avatar_url: string | null;
}

export interface DoctorProfile {
  id: string;
  user_id: string;
  specialization_id: string;
  medical_license_number: string;
  qualification: string | null;
  experience_years: number | null;
  bio: string | null;
  consultation_fee: string | number | null;
  is_approved: boolean;
  user: DoctorUserSummary & { role: string };
  specialization: Specialization;
}

export interface DoctorSlot {
  id: string;
  doctor_id: string;
  slot_date: string;
  start_time: string;
  end_time: string;
  status: string;
}

export interface PatientProfile {
  id: string;
  user_id: string;
  date_of_birth: string | null;
  address: string | null;
  user: UserProfile;
}

export type AppointmentStatus =
  | "PENDING"
  | "CONFIRMED"
  | "REJECTED"
  | "CANCELLED"
  | "COMPLETED";

export interface Appointment {
  id: string;
  patient_id: string;
  slot_id: string;
  reason: string | null;
  status: AppointmentStatus;
  rejection_reason: string | null;
  cancellation_reason: string | null;
  consultation_fee: string | number | null;
  created_at: string;
  slot: DoctorSlot & {
    doctor_profile: {
      id: string;
      consultation_fee: string | number | null;
      user: DoctorUserSummary;
      specialization: Specialization;
    };
  };
}

export function googleSignInUrl(): string {
  return `${API_URL}/auth/google`;
}
