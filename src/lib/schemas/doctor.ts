import { z } from "zod";

const timeString = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Enter a valid time");

export const availabilitySchema = z
  .object({
    day_of_week: z.coerce
      .number({ error: "Select a day" })
      .int()
      .min(0, "Select a day")
      .max(6, "Select a day"),
    start_time: timeString,
    end_time: timeString,
    slot_duration_minutes: z.coerce
      .number({ error: "Enter a slot duration" })
      .int()
      .positive("Must be positive")
      .max(240, "Must be 240 minutes or less"),
  })
  .refine((v) => v.end_time > v.start_time, {
    message: "End time must be after start time",
    path: ["end_time"],
  });

export type AvailabilityInput = z.infer<typeof availabilitySchema>;
export type AvailabilityFormValues = z.input<typeof availabilitySchema>;

export const generateSlotsSchema = z
  .object({
    start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Select a start date"),
    end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Select an end date"),
  })
  .refine((v) => v.end_date >= v.start_date, {
    message: "End date must be on or after start date",
    path: ["end_date"],
  });

export type GenerateSlotsInput = z.infer<typeof generateSlotsSchema>;

export const doctorProfileSchema = z.object({
  specialization_id: z.string().uuid("Select a specialization"),
  qualification: z.string().trim().max(255).optional(),
  experience_years: z.coerce
    .number({ error: "Enter a whole number" })
    .int()
    .min(0)
    .max(80)
    .optional(),
  bio: z.string().trim().max(5000).optional(),
  consultation_fee: z.coerce
    .number({ error: "Enter a valid amount" })
    .positive()
    .optional(),
});

export type DoctorProfileInput = z.infer<typeof doctorProfileSchema>;
export type DoctorProfileFormValues = z.input<typeof doctorProfileSchema>;

export const rejectAppointmentSchema = z.object({
  rejection_reason: z.string().trim().min(1, "Reason is required").max(1000),
});

export type RejectAppointmentInput = z.infer<typeof rejectAppointmentSchema>;

export const cancelAppointmentSchema = z.object({
  cancellation_reason: z.string().trim().max(1000).optional(),
});

export type CancelAppointmentInput = z.infer<typeof cancelAppointmentSchema>;
