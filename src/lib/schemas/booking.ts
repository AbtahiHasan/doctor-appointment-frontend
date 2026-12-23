import { z } from "zod";

export const bookAppointmentSchema = z.object({
  specialization_id: z.string().uuid("Select a specialization"),
  doctor_id: z.string().uuid("Select a doctor"),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Select a date"),
  slot_id: z.string().uuid("Select a time slot"),
  reason: z.string().trim().max(1000, "Reason is too long").optional(),
});

export type BookAppointmentInput = z.infer<typeof bookAppointmentSchema>;

export const patientProfileSchema = z.object({
  date_of_birth: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a valid date")
    .optional()
    .or(z.literal("")),
  address: z.string().trim().max(1000, "Address is too long").optional(),
});

export type PatientProfileInput = z.infer<typeof patientProfileSchema>;
