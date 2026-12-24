import { z } from "zod";

const optionalPositiveNumberString = z
  .string()
  .trim()
  .optional()
  .refine(
    (value) => !value || (!Number.isNaN(Number(value)) && Number(value) > 0),
    "Enter a valid positive number",
  );

const optionalNonNegativeNumberString = z
  .string()
  .trim()
  .optional()
  .refine(
    (value) =>
      !value || (!Number.isNaN(Number(value)) && Number(value) >= 0),
    "Enter a valid number",
  );

const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .email("Enter a valid email address");

export const createDoctorSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(100),
  email: emailField,
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
  specialization_id: z.string().uuid("Select a specialization"),
  medical_license_number: z
    .string()
    .trim()
    .min(1, "License number is required")
    .max(100),
  qualification: z.string().trim().max(255).optional(),
  experience_years: optionalNonNegativeNumberString,
  bio: z.string().trim().max(5000).optional(),
  consultation_fee: optionalPositiveNumberString,
  is_approved: z.boolean(),
});

export type CreateDoctorFormValues = z.input<typeof createDoctorSchema>;
export type CreateDoctorInput = z.output<typeof createDoctorSchema>;

export const updateDoctorSchema = z.object({
  specialization_id: z.string().uuid("Select a specialization"),
  medical_license_number: z
    .string()
    .trim()
    .min(1, "License number is required")
    .max(100),
  qualification: z.string().trim().max(255).optional(),
  experience_years: optionalNonNegativeNumberString,
  bio: z.string().trim().max(5000).optional(),
  consultation_fee: optionalPositiveNumberString,
});

export type UpdateDoctorFormValues = z.input<typeof updateDoctorSchema>;
export type UpdateDoctorInput = z.output<typeof updateDoctorSchema>;

export const specializationSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(100),
  description: z.string().trim().max(1000).optional(),
});

export type SpecializationFormValues = z.input<typeof specializationSchema>;
export type SpecializationInput = z.output<typeof specializationSchema>;

export const manageUserSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().trim().email("Enter a valid email address").max(255),
  phone: z.string().trim().max(20).optional(),
  password: z
    .string()
    .optional()
    .refine(
      (value) => !value || (value.length >= 8 && value.length <= 128),
      "Password must be 8–128 characters",
    ),
  role: z.enum(["PATIENT", "DOCTOR", "ADMIN"]),
  is_active: z.boolean(),
  date_of_birth: z
    .string()
    .optional()
    .refine(
      (value) => !value || /^\d{4}-\d{2}-\d{2}$/.test(value),
      "Use YYYY-MM-DD",
    ),
  address: z.string().trim().max(1000).optional(),
  specialization_id: z.string().optional(),
  medical_license_number: z.string().trim().max(100).optional(),
  qualification: z.string().trim().max(255).optional(),
  experience_years: optionalNonNegativeNumberString,
  bio: z.string().trim().max(5000).optional(),
  consultation_fee: optionalPositiveNumberString,
  is_approved: z.boolean(),
});

export type ManageUserFormValues = z.input<typeof manageUserSchema>;
export type ManageUserInput = z.output<typeof manageUserSchema>;
