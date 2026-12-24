"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  Clock,
  Home,
  Hourglass,
  Stethoscope,
} from "lucide-react";
import { AppointmentStatusBadge } from "@/components/appointment-status-badge";
import { Avatar } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppointment } from "@/hooks/use-patient";
import { ApiError } from "@/lib/api";
import { useInitiatePayment } from "@/hooks/use-payments";
import { Button } from "@/components/ui/button";
import {
  formatDateLong,
  formatFee,
  formatTimeLabel,
} from "@/lib/format";
import { cn } from "@/lib/utils";

function SuccessContent() {
  const params = useSearchParams();
  const id = params.get("id") ?? undefined;
  const paymentOutcome = params.get("payment");
  const query = useAppointment(id);
  const appointment = query.data;
  const payMutation = useInitiatePayment();
  const isPaid =
    appointment?.payments?.[0]?.status === "PAID" || paymentOutcome === "paid";
  const isCancelled = appointment?.status === "CANCELLED";
  const needsPayment =
    Boolean(id) &&
    !isPaid &&
    !isCancelled &&
    appointment?.status === "PENDING" &&
    Number(appointment?.consultation_fee ?? 0) > 0;
  const doctorId = appointment?.slot?.doctor_profile?.id;
  const paymentFailed =
    paymentOutcome === "failed" || paymentOutcome === "cancelled";

  return (
    <div className="mx-auto max-w-xl space-y-6 py-4">
      <div className="text-center">
        <span
          className={cn(
            "mx-auto flex size-16 items-center justify-center rounded-full ring-8",
            isCancelled
              ? "bg-rose-100 text-rose-600 ring-rose-50"
              : isPaid
                ? "bg-emerald-100 text-emerald-600 ring-emerald-50"
                : "bg-amber-100 text-amber-600 ring-amber-50",
          )}
        >
          <CheckCircle2 className="size-8" />
        </span>
        <h1 className="mt-5 text-2xl font-bold tracking-tight sm:text-3xl">
          {isCancelled
            ? "Booking cancelled"
            : isPaid
              ? "Payment received — waiting for doctor confirmation"
              : paymentFailed
                ? "Payment did not go through"
                : "Appointment requested"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {isCancelled
            ? "Payment was not completed in time, so this booking was cancelled and the slot was released."
            : isPaid
              ? "Your payment was successful. The doctor will confirm your booking shortly — you'll get a notification when they do."
              : paymentFailed
                ? "Your payment did not complete. The slot was released, so please book again to try another time."
                : paymentOutcome === "pending"
                  ? "Payment hasn't started yet. Complete it below to keep your slot."
                  : "Complete payment to keep this slot, or retry any time from My appointments."}
        </p>
        {isCancelled && doctorId && (
          <div className="mt-4">
            <Link
              href={`/dashboard/book?doctor=${doctorId}`}
              className={cn(buttonVariants(), "h-10")}
            >
              <CalendarDays className="size-4" />
              Book again
            </Link>
          </div>
        )}
        {needsPayment && id && (
          <div className="mt-4">
            <Button
              onClick={() => payMutation.mutate(id)}
              disabled={payMutation.isPending}
            >
              {payMutation.isPending
                ? "Redirecting…"
                : `Pay ${formatFee(appointment?.consultation_fee)} now`}
            </Button>
            {payMutation.isError && (
              <p className="mt-2 text-sm text-destructive">
                {payMutation.error instanceof ApiError
                  ? payMutation.error.message
                  : "Could not start payment. Please try again."}
              </p>
            )}
          </div>
        )}
      </div>

      {id && (query.isPending ? (
        <Skeleton className="h-64 rounded-2xl" />
      ) : appointment ? (
        <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/8">
          <div className="flex items-center justify-between gap-3 border-b border-border bg-muted/40 px-5 py-3">
            <p className="text-sm font-semibold">Booking summary</p>
            <AppointmentStatusBadge status={appointment.status} />
          </div>
          <div className="space-y-4 p-5">
            <div className="flex items-center gap-3">
              <Avatar
                name={appointment.slot.doctor_profile.user.name}
                src={appointment.slot.doctor_profile.user.avatar_url}
                size="xl"
              />
              <div className="min-w-0">
                <p className="font-semibold">
                  {appointment.slot.doctor_profile.user.name}
                </p>
                <p className="text-sm text-muted-foreground">
                  {appointment.slot.doctor_profile.specialization.name}
                </p>
              </div>
            </div>
            <dl className="grid gap-3 rounded-xl bg-muted/40 p-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="flex items-center gap-1.5 text-muted-foreground">
                  <CalendarDays className="size-3.5" />
                  Date
                </dt>
                <dd className="mt-0.5 font-medium">
                  {formatDateLong(appointment.slot.slot_date)}
                </dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-muted-foreground">
                  <Clock className="size-3.5" />
                  Time
                </dt>
                <dd className="mt-0.5 font-medium">
                  {formatTimeLabel(appointment.slot.start_time)} –{" "}
                  {formatTimeLabel(appointment.slot.end_time)}
                </dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-muted-foreground">
                  <Stethoscope className="size-3.5" />
                  Consultation fee
                </dt>
                <dd className="mt-0.5 font-medium">
                  {formatFee(appointment.consultation_fee)}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Booking reference</dt>
                <dd className="mt-0.5 font-mono text-xs font-medium">
                  {appointment.id.slice(0, 8).toUpperCase()}
                </dd>
              </div>
            </dl>
            <div className="flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-xs text-amber-800">
              <Hourglass className="mt-0.5 size-3.5 shrink-0" />
              {isCancelled
                ? "This booking was cancelled and the slot was released. You can book another time."
                : isPaid || appointment.status === "CONFIRMED"
                  ? "Payment received. The doctor will confirm your appointment — you'll get a notification when they do."
                  : "Payment is still pending. Complete it within 30 minutes to keep this slot."}
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl bg-card px-5 py-8 text-center ring-1 ring-foreground/8">
          <p className="text-sm text-muted-foreground">
            We could not load this booking, but it may still be in your
            appointments list.
          </p>
        </div>
      ))}

      <div className="grid gap-2 sm:grid-cols-2">
        <Link
          href="/dashboard/appointments"
          className={cn(buttonVariants(), "h-10")}
        >
          <CalendarCheck className="size-4" />
          View my appointments
        </Link>
        <Link
          href="/dashboard"
          className={cn(buttonVariants({ variant: "outline" }), "h-10")}
        >
          <Home className="size-4" />
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}

export default function BookingSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-xl space-y-4 py-4">
          <Skeleton className="mx-auto size-16 rounded-full" />
          <Skeleton className="mx-auto h-8 w-64" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  );
}
