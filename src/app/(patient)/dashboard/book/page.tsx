"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  useCreateAppointment,
  useDoctors,
  useDoctorSlots,
  useSpecializations,
} from "@/hooks/use-patient";
import { ApiError } from "@/lib/api";
import { formatDate, formatFee, formatTime } from "@/lib/format";
import { bookAppointmentSchema, type BookAppointmentInput } from "@/lib/schemas/booking";
import { cn } from "@/lib/utils";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-sm text-destructive">{message}</p>;
}

function SectionTitle({ step, children }: { step: number; children: string }) {
  return (
    <CardTitle className="flex items-center gap-2 text-base">
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
        {step}
      </span>
      {children}
    </CardTitle>
  );
}

export default function BookAppointmentPage() {
  const router = useRouter();
  const createMutation = useCreateAppointment();
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm<BookAppointmentInput>({
    resolver: zodResolver(bookAppointmentSchema),
    defaultValues: { reason: "" },
  });

  const specializationId = useWatch({ control, name: "specialization_id" });
  const doctorId = useWatch({ control, name: "doctor_id" });
  const date = useWatch({ control, name: "date" });
  const slotId = useWatch({ control, name: "slot_id" });

  const specializationsQuery = useSpecializations();
  const doctorsQuery = useDoctors(specializationId || undefined);
  const slotsQuery = useDoctorSlots(doctorId || undefined, date || undefined);

  const doctors = doctorsQuery.data ?? [];
  const selectedDoctor = doctors.find((d) => d.id === doctorId);
  const slots = slotsQuery.data ?? [];
  const selectedSlot = slots.find((s) => s.id === slotId);

  const onSubmit = (data: BookAppointmentInput) => {
    createMutation.mutate(data, {
      onSuccess: () => router.push("/dashboard/appointments"),
    });
  };

  const serverError =
    createMutation.error instanceof ApiError
      ? createMutation.error.message
      : null;

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Book an appointment
        </h1>
        <p className="text-sm text-muted-foreground">
          Choose a specialization, doctor, and a time that works for you.
        </p>
      </div>

      {serverError && (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {serverError}
        </p>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <Card>
          <CardHeader>
            <SectionTitle step={1}>Specialization</SectionTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Select
              value={specializationId}
              onValueChange={(value) => {
                if (!value) return;
                setValue("specialization_id", value, { shouldValidate: true });
                setValue("doctor_id", "");
                setValue("slot_id", "");
              }}
              disabled={specializationsQuery.isPending}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a specialization" />
              </SelectTrigger>
              <SelectContent>
                {(specializationsQuery.data ?? []).map((spec) => (
                  <SelectItem key={spec.id} value={spec.id}>
                    {spec.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError message={errors.specialization_id?.message} />
            {specializationsQuery.isError && (
              <p className="text-sm text-destructive">
                Could not load specializations.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <SectionTitle step={2}>Doctor</SectionTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {!specializationId ? (
              <p className="text-sm text-muted-foreground">
                Select a specialization first.
              </p>
            ) : doctorsQuery.isPending ? (
              <p className="text-sm text-muted-foreground">Loading doctors…</p>
            ) : doctors.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No doctors available for this specialization yet.
              </p>
            ) : (
              <div className="space-y-2">
                {doctors.map((doctor) => (
                  <button
                    key={doctor.id}
                    type="button"
                    onClick={() => {
                      setValue("doctor_id", doctor.id, { shouldValidate: true });
                      setValue("slot_id", "");
                    }}
                    className={cn(
                      "flex w-full flex-wrap items-center justify-between gap-2 rounded-lg border px-4 py-3 text-left",
                      doctorId === doctor.id
                        ? "border-primary bg-blue-50"
                        : "border-border hover:bg-muted",
                    )}
                  >
                    <span>
                      <span className="font-medium">{doctor.user.name}</span>
                      <span className="block text-sm text-muted-foreground">
                        {doctor.qualification ?? "—"} ·{" "}
                        {doctor.experience_years !== null
                          ? `${doctor.experience_years} years experience`
                          : "Experience not listed"}
                      </span>
                    </span>
                    <span className="text-sm font-medium">
                      {formatFee(doctor.consultation_fee)}
                    </span>
                  </button>
                ))}
              </div>
            )}
            <FieldError message={errors.doctor_id?.message} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <SectionTitle step={3}>Date and time</SectionTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="max-w-xs space-y-2">
              <Label htmlFor="date">Appointment date</Label>
              <Input
                id="date"
                type="date"
                min={today}
                {...register("date", {
                  onChange: () => setValue("slot_id", ""),
                })}
              />
              <FieldError message={errors.date?.message} />
            </div>

            {!doctorId || !date ? (
              <p className="text-sm text-muted-foreground">
                Select a doctor and a date to see available slots.
              </p>
            ) : slotsQuery.isPending ? (
              <p className="text-sm text-muted-foreground">Loading slots…</p>
            ) : slots.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No slots for {date ? formatDate(date) : "that day"}. Try another date.
              </p>
            ) : (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {slots.map((slot) => {
                  const available = slot.status === "AVAILABLE";
                  const selected = slotId === slot.id;
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      disabled={!available}
                      onClick={() =>
                        setValue("slot_id", slot.id, { shouldValidate: true })
                      }
                      className={cn(
                        "rounded-md border px-2 py-2 text-sm",
                        selected
                          ? "border-primary bg-primary text-primary-foreground"
                          : available
                            ? "border-border bg-card hover:bg-muted"
                            : "cursor-not-allowed border-border bg-muted text-muted-foreground line-through",
                      )}
                    >
                      {formatTime(slot.start_time)}
                    </button>
                  );
                })}
              </div>
            )}
            <FieldError message={errors.slot_id?.message} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <SectionTitle step={4}>Reason (optional)</SectionTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Textarea
              placeholder="Briefly describe your problem, e.g. chest pain for two days"
              rows={3}
              {...register("reason")}
            />
            <FieldError message={errors.reason?.message} />
          </CardContent>
        </Card>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            {selectedDoctor && date && selectedSlot
              ? `${selectedDoctor.user.name} · ${formatDate(date)} at ${formatTime(selectedSlot.start_time)} · ${formatFee(selectedDoctor.consultation_fee)}`
              : "Complete the steps above to confirm your booking."}
          </p>
          <Button type="submit" disabled={createMutation.isPending}>
            {createMutation.isPending ? "Booking…" : "Confirm booking"}
          </Button>
        </div>
      </form>
    </div>
  );
}
