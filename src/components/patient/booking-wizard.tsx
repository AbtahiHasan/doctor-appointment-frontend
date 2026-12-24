"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Loader2,
  Search,
  Stethoscope,
  UserRound,
  Wallet,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import {
  useCreateAppointment,
  useDoctorSlots,
  usePatientProfile,
} from "@/hooks/use-patient";
import { useInitiatePayment } from "@/hooks/use-payments";
import {
  usePublicDoctor,
  usePublicDoctors,
  usePublicSpecializations,
} from "@/hooks/use-public";
import { ApiError } from "@/lib/api";
import {
  addDaysISO,
  formatDateLong,
  formatDayLabel,
  formatDayNumber,
  formatFee,
  formatMonthShort,
  formatTimeLabel,
  todayISO,
} from "@/lib/format";
import { cn } from "@/lib/utils";

const STEPS = ["Doctor", "Date & time", "Details", "Review"];

function dayOfWeek(iso: string) {
  return new Date(`${iso}T00:00:00`).getDay();
}

function slotPeriod(time: string) {
  const hour = Number(time.slice(0, 2));
  if (hour < 12) return "Morning";
  if (hour < 17) return "Afternoon";
  return "Evening";
}

export function BookingWizard() {
  const router = useRouter();
  const params = useSearchParams();
  const initialDoctor = params.get("doctor") ?? "";
  const initialSpecialization = params.get("specialization") ?? "all";

  const [step, setStep] = useState(initialDoctor ? 2 : 1);
  const [doctorId, setDoctorId] = useState(initialDoctor);
  const [specialization, setSpecialization] = useState(initialSpecialization);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [date, setDate] = useState<string | null>(null);
  const [slotId, setSlotId] = useState<string | null>(null);
  const [reason, setReason] = useState("");

  const createMutation = useCreateAppointment();
  const payMutation = useInitiatePayment();
  const [createdAppointmentId, setCreatedAppointmentId] = useState<string | null>(null);
  const lastDoctorParam = useRef<string | null>(null);

  // The wizard stays mounted when navigating to this same route with a new
  // ?doctor= value (e.g. "Book" from Find a doctor), so useState initializers
  // only see the first param. Sync state whenever the param actually changes.
  useEffect(() => {
    if (lastDoctorParam.current === initialDoctor) return;
    lastDoctorParam.current = initialDoctor;

    setDoctorId(initialDoctor);
    setDate(null);
    setSlotId(null);
    setCreatedAppointmentId(null);
    setReason("");
    setStep(initialDoctor ? 2 : 1);
  }, [initialDoctor]);

  const profileQuery = usePatientProfile();
  const specializationsQuery = usePublicSpecializations();
  const doctorsQuery = usePublicDoctors({
    q: search || undefined,
    specialization_id:
      specialization === "all" ? undefined : specialization,
    limit: 30,
  });
  const detailQuery = usePublicDoctor(doctorId || undefined);
  const slotsQuery = useDoctorSlots(doctorId || undefined, date || undefined);

  const doctor = detailQuery.data;
  const slots = useMemo(() => slotsQuery.data ?? [], [slotsQuery.data]);
  const selectedSlot = slots.find((slot) => slot.id === slotId);
  const doctors = doctorsQuery.data?.items ?? [];

  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput.trim()), 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const availableDates = useMemo(() => {
    const start = todayISO();
    const dates = Array.from({ length: 21 }, (_, index) =>
      addDaysISO(start, index),
    );
    const days = new Set((doctor?.availability ?? []).map((a) => a.day_of_week));
    if (days.size === 0) return dates.slice(0, 14);
    return dates.filter((iso) => days.has(dayOfWeek(iso)));
  }, [doctor]);

  // Keep the selected date valid when the doctor changes.
  useEffect(() => {
    if (!doctorId) return;
    if (!date || !availableDates.includes(date)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDate(availableDates[0] ?? null);
      setSlotId(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doctorId, availableDates]);

  const groupedSlots = useMemo(() => {
    const groups: Record<string, typeof slots> = {};
    for (const slot of slots) {
      const period = slotPeriod(slot.start_time);
      (groups[period] ??= []).push(slot);
    }
    return groups;
  }, [slots]);

  function chooseDoctor(id: string) {
    setDoctorId(id);
    setDate(null);
    setSlotId(null);
    setStep(2);
  }

  function submit() {
    const startPayment = (appointmentId: string) => {
      payMutation.mutate(appointmentId, {
        onError: () => {
          // Appointment exists; patient can retry payment from the success page / appointments list.
          router.push(`/dashboard/book/success?id=${appointmentId}&payment=pending`);
        },
      });
    };
    if (createdAppointmentId) {
      startPayment(createdAppointmentId);
      return;
    }
    if (!slotId) return;
    createMutation.mutate(
      {
        slot_id: slotId,
        reason: reason.trim() || undefined,
      },
      {
        onSuccess: (appointment) => {
          setCreatedAppointmentId(appointment.id);
          if (!appointment.consultation_fee || Number(appointment.consultation_fee) <= 0) {
            router.push(`/dashboard/book/success?id=${appointment.id}`);
            return;
          }
          startPayment(appointment.id);
        },
      },
    );
  }

  const paymentError =
    payMutation.error instanceof ApiError
      ? payMutation.error.message
      : payMutation.isError
        ? "Could not start payment. You can retry from the success page."
        : null;
  const serverError =
    paymentError ??
    (createMutation.error instanceof ApiError
      ? createMutation.error.message
      : createMutation.isError
        ? "Could not book the appointment. Please try again."
        : null);
  const canContinue =
    step === 1 ? Boolean(doctorId) : step === 2 ? Boolean(slotId) : true;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Book an appointment
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Pick your doctor, choose an open slot, and confirm.
        </p>
      </div>

      {/* Stepper */}
      <ol className="flex items-center gap-2">
        {STEPS.map((label, index) => {
          const number = index + 1;
          const done = step > number;
          const current = step === number;
          return (
            <li key={label} className="flex flex-1 items-center gap-2 last:flex-none">
              <button
                type="button"
                onClick={() => {
                  if (number < step) setStep(number);
                }}
                disabled={number >= step}
                className="flex items-center gap-2 text-left disabled:cursor-default"
              >
                <span
                  className={cn(
                    "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors",
                    done
                      ? "bg-emerald-100 text-emerald-700"
                      : current
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground",
                  )}
                >
                  {done ? <Check className="size-3.5" /> : number}
                </span>
                <span
                  className={cn(
                    "hidden text-xs font-medium sm:block",
                    current ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {label}
                </span>
              </button>
              {index < STEPS.length - 1 && (
                <span
                  className={cn(
                    "h-px flex-1",
                    done ? "bg-emerald-300" : "bg-border",
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>

      {step === 1 && (
        <section className="space-y-4">
          <div className="rounded-2xl bg-card p-4 ring-1 ring-foreground/8">
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Search doctors"
                  className="h-10 pl-9"
                />
              </div>
              <Select
                items={[
                  { value: "all", label: "All specialties" },
                  ...(specializationsQuery.data ?? []).map((item) => ({
                    value: item.id,
                    label: item.name,
                  })),
                ]}
                value={specialization}
                onValueChange={(value) => {
                  if (value) setSpecialization(value);
                }}
              >
                <SelectTrigger className="h-10 w-full sm:w-52">
                  <SelectValue placeholder="All specialties">
                    {(value) => {
                      if (!value || value === "all") return "All specialties";
                      return (
                        (specializationsQuery.data ?? []).find(
                          (item) => item.id === value,
                        )?.name ?? "All specialties"
                      );
                    }}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All specialties</SelectItem>
                  {(specializationsQuery.data ?? []).map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {doctorsQuery.isPending ? (
            <div className="space-y-2">
              <Skeleton className="h-20 rounded-xl" />
              <Skeleton className="h-20 rounded-xl" />
              <Skeleton className="h-20 rounded-xl" />
            </div>
          ) : doctors.length === 0 ? (
            <div className="rounded-2xl bg-card px-6 py-12 text-center ring-1 ring-foreground/8">
              <p className="font-medium">No doctors match your search</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Try another name or specialty.
              </p>
            </div>
          ) : (
            <ul className="space-y-2">
              {doctors.map((item) => {
                const active = item.id === doctorId;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => chooseDoctor(item.id)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-xl bg-card p-4 text-left ring-1 transition-all",
                        active
                          ? "ring-2 ring-primary"
                          : "ring-foreground/8 hover:shadow-card hover:ring-primary/30",
                      )}
                    >
                      <Avatar
                        name={item.user.name}
                        src={item.user.avatar_url}
                        size="lg"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">
                          {item.user.name}
                        </p>
                        <p className="truncate text-sm text-muted-foreground">
                          {item.specialization.name}
                          {item.experience_years !== null
                            ? ` · ${item.experience_years} yrs`
                            : ""}
                        </p>
                        <p className="mt-1 text-sm font-medium">
                          {formatFee(item.consultation_fee)}
                        </p>
                      </div>
                      <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}

      {step === 2 && (
        <section className="space-y-4">
          <DoctorStrip doctor={doctor} loading={detailQuery.isPending} />

          <div className="rounded-2xl bg-card p-4 ring-1 ring-foreground/8">
            <p className="text-sm font-semibold">Choose a date</p>
            {availableDates.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                No upcoming days on this doctor&apos;s schedule.
              </p>
            ) : (
              <div className="-mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-2">
                {availableDates.map((iso) => {
                  const active = iso === date;
                  return (
                    <button
                      key={iso}
                      type="button"
                      onClick={() => {
                        setDate(iso);
                        setSlotId(null);
                      }}
                      className={cn(
                        "flex w-16 shrink-0 flex-col items-center rounded-xl border px-2 py-2.5 transition-colors",
                        active
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-card hover:border-primary/40 hover:bg-muted/50",
                      )}
                    >
                      <span className="text-[11px] font-medium opacity-80">
                        {formatDayLabel(iso)}
                      </span>
                      <span className="text-lg font-bold">
                        {formatDayNumber(iso)}
                      </span>
                      <span className="text-[11px] opacity-80">
                        {formatMonthShort(iso)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-card p-4 ring-1 ring-foreground/8">
            <p className="flex items-center gap-1.5 text-sm font-semibold">
              <Clock className="size-4 text-primary" />
              Available times
              {date && (
                <span className="font-normal text-muted-foreground">
                  · {formatDateLong(date)}
                </span>
              )}
            </p>

            {!doctorId ? (
              <p className="mt-3 text-sm text-muted-foreground">
                Select a doctor first.
              </p>
            ) : slotsQuery.isPending ? (
              <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                {Array.from({ length: 8 }).map((_, index) => (
                  <Skeleton key={index} className="h-10 rounded-lg" />
                ))}
              </div>
            ) : slots.length === 0 ? (
              <div className="mt-3 rounded-xl bg-muted/60 px-4 py-6 text-center">
                <p className="text-sm text-muted-foreground">
                  No slots on this day. Try another date.
                </p>
              </div>
            ) : (
              <div className="mt-3 space-y-4">
                {Object.entries(groupedSlots).map(([period, periodSlots]) => (
                  <div key={period}>
                    <p className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                      {period}
                    </p>
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                      {periodSlots.map((slot) => {
                        const available = slot.status === "AVAILABLE";
                        const active = slot.id === slotId;
                        return (
                          <button
                            key={slot.id}
                            type="button"
                            disabled={!available}
                            onClick={() => setSlotId(slot.id)}
                            className={cn(
                              "rounded-lg border px-2 py-2.5 text-sm font-medium transition-colors",
                              active
                                ? "border-primary bg-primary text-primary-foreground"
                                : available
                                  ? "border-border bg-card hover:border-primary/40 hover:bg-muted/50"
                                  : "cursor-not-allowed border-border bg-muted text-muted-foreground line-through",
                            )}
                          >
                            {formatTimeLabel(slot.start_time)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="space-y-4">
          <DoctorStrip doctor={doctor} loading={detailQuery.isPending} />

          <div className="rounded-2xl bg-card p-5 ring-1 ring-foreground/8">
            <p className="flex items-center gap-1.5 text-sm font-semibold">
              <UserRound className="size-4 text-primary" />
              Patient details
            </p>
            {profileQuery.isPending ? (
              <Skeleton className="mt-3 h-16 rounded-xl" />
            ) : profileQuery.data ? (
              <dl className="mt-3 space-y-1 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Name</dt>
                  <dd className="font-medium">
                    {profileQuery.data.user.name}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Email</dt>
                  <dd className="truncate font-medium">
                    {profileQuery.data.user.email}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Phone</dt>
                  <dd className="font-medium">
                    {profileQuery.data.user.phone ?? "Not added"}
                  </dd>
                </div>
              </dl>
            ) : null}
            <p className="mt-3 text-xs text-muted-foreground">
              Need to update these? Edit them in your profile after booking.
            </p>
          </div>

          <div className="rounded-2xl bg-card p-5 ring-1 ring-foreground/8">
            <label
              htmlFor="reason"
              className="flex items-center gap-1.5 text-sm font-semibold"
            >
              <Stethoscope className="size-4 text-primary" />
              Reason for visit
              <span className="font-normal text-muted-foreground">
                (optional)
              </span>
            </label>
            <Textarea
              id="reason"
              value={reason}
              maxLength={1000}
              rows={4}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Briefly describe your concern, e.g. persistent chest pain for two days"
              className="mt-3"
            />
            <p className="mt-1.5 text-right text-xs text-muted-foreground">
              {reason.length}/1000
            </p>
          </div>
        </section>
      )}

      {step === 4 && (
        <section className="space-y-4">
          <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/8">
            <div className="border-b border-border bg-muted/40 px-5 py-3">
              <p className="text-sm font-semibold">Review your booking</p>
            </div>
            <div className="space-y-4 p-5">
              <div className="flex items-center gap-3">
                <Avatar
                  name={doctor?.user.name ?? "Doctor"}
                  src={doctor?.user.avatar_url}
                  size="lg"
                />
                <div className="min-w-0">
                  <p className="font-semibold">{doctor?.user.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {doctor?.specialization.name}
                  </p>
                </div>
              </div>
              <dl className="grid gap-3 rounded-xl bg-muted/40 p-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="flex items-center gap-1.5 text-muted-foreground">
                    <CalendarCheck className="size-3.5" />
                    Date
                  </dt>
                  <dd className="mt-0.5 font-medium">
                    {date ? formatDateLong(date) : "—"}
                  </dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1.5 text-muted-foreground">
                    <Clock className="size-3.5" />
                    Time
                  </dt>
                  <dd className="mt-0.5 font-medium">
                    {selectedSlot
                      ? `${formatTimeLabel(selectedSlot.start_time)} – ${formatTimeLabel(selectedSlot.end_time)}`
                      : "—"}
                  </dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1.5 text-muted-foreground">
                    <Wallet className="size-3.5" />
                    Consultation fee
                  </dt>
                  <dd className="mt-0.5 font-medium">
                    {formatFee(doctor?.consultation_fee ?? null)}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Patient</dt>
                  <dd className="mt-0.5 font-medium">
                    {profileQuery.data?.user.name ?? "—"}
                  </dd>
                </div>
              </dl>
              {reason.trim() && (
                <div>
                  <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                    Reason
                  </p>
                  <p className="mt-1 text-sm">{reason.trim()}</p>
                </div>
              )}
              <p className="flex items-start gap-1.5 rounded-xl bg-blue-50 px-3 py-2.5 text-xs text-blue-800">
                <CheckCircle2 className="mt-0.5 size-3.5 shrink-0" />
                You will be taken to SSLCommerz to pay securely. Your
                appointment is confirmed as soon as the payment succeeds.
                Complete payment within 30 minutes to keep this slot — unpaid
                bookings are cancelled automatically.
              </p>
            </div>
          </div>

          {serverError && (
            <p className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {serverError}
            </p>
          )}
        </section>
      )}

      {/* Footer */}
      <div className="sticky bottom-20 z-10 flex items-center justify-between gap-3 rounded-2xl border border-border bg-card/95 p-3 shadow-card backdrop-blur lg:bottom-4">
        <Button
          variant="ghost"
          onClick={() => setStep((value) => Math.max(1, value - 1))}
          disabled={step === 1 || createMutation.isPending}
        >
          <ArrowLeft className="size-4" />
          Back
        </Button>
        <div className="flex items-center gap-3">
          {step === 4 && (
            <p className="hidden text-sm text-muted-foreground sm:block">
              {formatFee(doctor?.consultation_fee ?? null)} · secure payment via SSLCommerz
            </p>
          )}
          {step < 4 ? (
            <Button
              onClick={() => setStep((value) => Math.min(4, value + 1))}
              disabled={!canContinue}
            >
              Continue
              <ArrowRight className="size-4" />
            </Button>
          ) : (
            <Button onClick={submit} disabled={createMutation.isPending || payMutation.isPending}>
              {payMutation.isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Redirecting to payment…
                </>
              ) : createMutation.isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Booking…
                </>
              ) : (
                <>
                  {doctor?.consultation_fee && Number(doctor.consultation_fee) > 0
                    ? `Pay ${formatFee(doctor.consultation_fee)} & confirm`
                    : "Confirm booking"}
                  <CheckCircle2 className="size-4" />
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function DoctorStrip({
  doctor,
  loading,
}: {
  doctor:
    | {
        user: { name: string; avatar_url: string | null };
        specialization: { name: string };
        consultation_fee: string | number | null;
      }
    | undefined;
  loading: boolean;
}) {
  if (loading) {
    return <Skeleton className="h-24 rounded-2xl" />;
  }
  if (!doctor) {
    return (
      <div className="rounded-2xl bg-card px-5 py-6 text-center ring-1 ring-foreground/8">
        <p className="text-sm text-muted-foreground">
          Choose a doctor to see their availability.
        </p>
        <Link
          href="/dashboard/find-doctor"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }), "mt-3")}
        >
          Find a doctor
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-card p-4 ring-1 ring-foreground/8">
      <Avatar name={doctor.user.name} src={doctor.user.avatar_url} size="lg" />
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{doctor.user.name}</p>
        <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
          <Badge variant="secondary" className="bg-blue-50 text-blue-700">
            {doctor.specialization.name}
          </Badge>
          <span className="text-sm text-muted-foreground">
            {formatFee(doctor.consultation_fee)}
          </span>
        </div>
      </div>
    </div>
  );
}
