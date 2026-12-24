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

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthSession {
  user: UserProfile;
  tokens: AuthTokens;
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
async function parseEnvelope<T>(
  res: Response,
): Promise<(ApiResponse<T> & { details?: unknown; meta?: PaginationMeta }) | null> {
  if (res.status === 204) {
    return null;
  }

  const body = (await res.json().catch(() => null)) as
    | (ApiResponse<T> & { details?: unknown; meta?: PaginationMeta })
    | null;

  if (!res.ok || !body?.success) {
    const detailMessage = formatDetails(body?.details);
    throw new ApiError(
      res.status,
      detailMessage ?? body?.message ?? "Something went wrong",
      body?.details,
    );
  }

  return body;
}

export async function parseApiResponse<T>(res: Response): Promise<T> {
  const body = await parseEnvelope<T>(res);
  return (body?.data ?? undefined) as T;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Paginated<T> {
  items: T[];
  meta: PaginationMeta;
}

export async function parsePaginatedResponse<T>(
  res: Response,
): Promise<Paginated<T>> {
  const body = await parseEnvelope<T[]>(res);
  return {
    items: body?.data ?? [],
    meta: body?.meta ?? { page: 1, limit: 10, total: 0, totalPages: 1 },
  };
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
  availability?: DoctorAvailability[];
}

export interface DoctorAvailability {
  id: string;
  doctor_id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  slot_duration_minutes: number;
  is_active: boolean;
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

export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "CANCELLED" | "REFUNDED";

export interface PaymentSummary {
  id: string;
  status: PaymentStatus;
  amount: string | number;
  currency: string;
  transaction_id: string;
  paid_at: string | null;
}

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
  patient?: {
    user: DoctorUserSummary;
  } | null;
  payments?: PaymentSummary[];
}

/* ------------------------------------------------------------------ */
/* Public (marketing site) types                                       */
/* ------------------------------------------------------------------ */

export interface PublicSpecialization {
  id: string;
  name: string;
  description: string | null;
  doctor_count: number;
}

export interface PublicDoctorSummary {
  id: string;
  qualification: string | null;
  experience_years: number | null;
  bio: string | null;
  consultation_fee: string | number | null;
  is_approved: boolean;
  created_at: string;
  user: { name: string; avatar_url: string | null };
  specialization: { id: string; name: string; description: string | null };
  next_available_date: string | null;
}

export interface PublicDoctorAvailability {
  id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  slot_duration_minutes: number;
}

export interface PublicDoctorDetail extends PublicDoctorSummary {
  availability: PublicDoctorAvailability[];
}

export interface PublicStats {
  doctors: number;
  specializations: number;
}

export interface AppNotification {
  id: string;
  user_id: string;
  appointment_id: string | null;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

/* ------------------------------------------------------------------ */
/* Admin types                                                         */
/* ------------------------------------------------------------------ */

export interface AdminStats {
  users: {
    total: number;
    active: number;
    patients: number;
    doctors: number;
    admins: number;
  };
  doctors: {
    total: number;
    approved: number;
    pending: number;
  };
  appointments: {
    total: number;
    today: number;
    PENDING: number;
    CONFIRMED: number;
    REJECTED: number;
    CANCELLED: number;
    COMPLETED: number;
  };
  payments: {
    total: number;
    PENDING: number;
    PAID: number;
    FAILED: number;
    CANCELLED: number;
    REFUNDED: number;
    revenue: number;
  };
  specializations: number;
}

export interface AdminDoctor {
  id: string;
  user_id: string;
  specialization_id: string;
  medical_license_number: string;
  qualification: string | null;
  experience_years: number | null;
  bio: string | null;
  consultation_fee: string | number | null;
  is_approved: boolean;
  created_at: string;
  updated_at: string;
  user: {
    id: string;
    name: string;
    email: string;
    phone?: string | null;
    avatar_url: string | null;
    role?: string;
    is_active?: boolean;
    created_at?: string;
  };
  specialization: Specialization;
  availability?: DoctorAvailability[];
  _count?: { slots: number; availability: number };
}

export interface AdminUser {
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
  patient_profile: {
    id: string;
    date_of_birth: string | null;
    address: string | null;
  } | null;
  doctor_profile: {
    id: string;
    is_approved: boolean;
    specialization_id: string;
    medical_license_number: string;
    qualification: string | null;
    experience_years: number | null;
    bio: string | null;
    consultation_fee: string | number | null;
    specialization: { name: string };
  } | null;
}

export interface AdminPatient {
  id: string;
  user_id: string;
  date_of_birth: string | null;
  address: string | null;
  created_at: string;
  user: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    avatar_url: string | null;
    is_active: boolean;
    created_at: string;
  };
  _count: { appointments: number };
}

export interface AdminPayment {
  id: string;
  appointment_id: string;
  patient_id: string;
  transaction_id: string;
  amount: string | number;
  currency: string;
  payment_method: string;
  status: PaymentStatus;
  session_key: string | null;
  validation_id: string | null;
  bank_transaction_id: string | null;
  card_type: string | null;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
  appointment: {
    id: string;
    status: AppointmentStatus;
    consultation_fee: string | number | null;
    slot: {
      id: string;
      slot_date: string;
      start_time: string;
      end_time: string;
      doctor_profile: {
        id: string;
        user: { id: string; name: string; email: string; avatar_url: string | null };
        specialization: { id: string; name: string };
      };
    };
    patient: {
      user: { id: string; name: string; email: string; avatar_url: string | null };
    };
  };
}

const ROLE_HOME_PATHS: Record<string, string> = {
  PATIENT: "/dashboard",
  DOCTOR: "/doctor",
  ADMIN: "/admin",
};

export function getRoleHomePath(role: string): string {
  return ROLE_HOME_PATHS[role] ?? "/";
}

export function googleSignInUrl(next?: string | null): string {
  const url = `${API_URL}/auth/google`;
  return next ? `${url}?next=${encodeURIComponent(next)}` : url;
}
