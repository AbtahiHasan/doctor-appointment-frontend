"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  CreditCard,
  FileText,
  Hash,
  Stethoscope,
  Trash2,
  UserRound,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { AppointmentStatusBadge, PaymentStatusBadge } from "@/components/appointment-status-badge";
import { AppointmentActions } from "@/components/patient/appointment-actions";
import { Avatar } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { useAppointment, useDeleteAppointment } from "@/hooks/use-patient";
import { ApiError, type Appointment } from "@/lib/api";
import {
  formatDateLong,
  formatFee,
  formatTimeLabel,
} from "@/lib/format";
import { cn } from "@/lib/utils";

function Row({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof Clock;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-3">
      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <div className="text-sm font-medium">{children}</div>
      </div>
    </div>
  );
}

function DeleteAppointmentButton({
  appointment,
}: {
  appointment: Appointment;
}) {
  const router = useRouter();
  const toast = useToast();
  const deleteMutation = useDeleteAppointment();
  const canDelete =
    appointment.status === "CANCELLED" ||
    appointment.status === "REJECTED" ||
    (appointment.status === "PENDING" &&
      (appointment.payments?.length ?? 0) === 0);

  if (!canDelete) return null;

  return (
    <AlertDialog>
      <AlertDialogTrigger
        render={
          <Button
            variant="ghost"
            className="text-muted-foreground hover:text-destructive"
          />
        }
      >
        <Trash2 className="size-4" />
        Delete record
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this appointment?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently removes the booking from your history. This cannot
            be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep it</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={() =>
              deleteMutation.mutate(appointment.id, {
                onSuccess: () => {
                  toast.success("Appointment deleted");
                  router.push("/dashboard/appointments");
                  router.refresh();
                },
                onError: (error) =>
                  toast.error(
                    "Could not delete the appointment",
                    error instanceof ApiError ? error.message : undefined,
                  ),
              })
            }
          >
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function AppointmentDetail({ id }: { id: string }) {
  const query = useAppointment(id);

  if (query.isPending) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    );
  }

  if (query.isError || !query.data) {
    return (
      <div className="mx-auto max-w-2xl py-16 text-center">
        <h1 className="text-2xl font-bold tracking-tight">
          Appointment not found
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This appointment may have been removed, or it does not belong to your
          account.
        </p>
        <Link
          href="/dashboard/appointments"
          className={cn(buttonVariants({ variant: "outline" }), "mt-6")}
        >
          <ArrowLeft className="size-4" />
          Back to appointments
        </Link>
      </div>
    );
  }

  const appointment = query.data;
  const doctor = appointment.slot.doctor_profile;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <Link
          href="/dashboard/appointments"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          All appointments
        </Link>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold tracking-tight">
            Appointment details
          </h1>
          <AppointmentStatusBadge status={appointment.status} />
        </div>
        <p className="mt-1 font-mono text-xs text-muted-foreground">
          Ref {appointment.id.slice(0, 8).toUpperCase()}
        </p>
      </div>

      <Card className="gap-0 rounded-2xl p-0 ring-1 ring-foreground/8">
        <div className="flex items-center gap-3 border-b border-border p-5">
          <Avatar
            name={doctor.user.name}
            src={doctor.user.avatar_url}
            size="xl"
          />
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{doctor.user.name}</p>
            <p className="text-sm text-muted-foreground">
              {doctor.specialization.name}
            </p>
          </div>
          <Link
            href={`/doctors/${doctor.id}`}
            className={cn(buttonVariants({ variant: "outline" }), "h-8")}
          >
            Profile
          </Link>
        </div>
        <CardContent className="grid gap-4 p-5 sm:grid-cols-2">
          <Row icon={CalendarDays} label="Date">
            {formatDateLong(appointment.slot.slot_date)}
          </Row>
          <Row icon={Clock} label="Time">
            {formatTimeLabel(appointment.slot.start_time)} –{" "}
            {formatTimeLabel(appointment.slot.end_time)}
          </Row>
          <Row icon={CreditCard} label="Consultation fee">
            {formatFee(appointment.consultation_fee)} via SSLCommerz
          </Row>
          <Row icon={UserRound} label="Patient">
            {appointment.patient?.user.name ?? "You"}
          </Row>
          <Row icon={Hash} label="Booking reference">
            <span className="font-mono text-xs break-all">
              {appointment.id.toUpperCase()}
            </span>
          </Row>
          {appointment.payments?.[0] && (
            <Row icon={CreditCard} label="Payment">
              <span className="inline-flex items-center gap-2">
                <PaymentStatusBadge status={appointment.payments[0].status} />
                {formatFee(appointment.payments[0].amount)}
              </span>
            </Row>
          )}
          <Row icon={Stethoscope} label="Status">
            {appointment.status.charAt(0) +
              appointment.status.slice(1).toLowerCase()}
          </Row>
        </CardContent>
      </Card>

      <Card className="gap-0 rounded-2xl p-0 ring-1 ring-foreground/8">
        <CardContent className="space-y-4 p-5">
          <div className="flex items-start gap-3">
            <FileText className="mt-0.5 size-4 shrink-0 text-primary" />
            <div>
              <p className="text-sm font-semibold">Reason for visit</p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {appointment.reason || "No reason was provided."}
              </p>
            </div>
          </div>
          {appointment.rejection_reason && (
            <div className="rounded-xl bg-rose-50 px-3.5 py-3 text-sm text-rose-700">
              <p className="font-medium">Doctor&apos;s note</p>
              <p className="mt-0.5">{appointment.rejection_reason}</p>
            </div>
          )}
          {appointment.cancellation_reason && (
            <div className="rounded-xl bg-muted px-3.5 py-3 text-sm">
              <p className="font-medium">Cancellation reason</p>
              <p className="mt-0.5 text-muted-foreground">
                {appointment.cancellation_reason}
              </p>
            </div>
          )}
          {(appointment.status === "PENDING" ||
            appointment.status === "CONFIRMED") && (
            <p className="rounded-xl bg-blue-50 px-3.5 py-3 text-xs text-blue-800">
              {appointment.status === "PENDING"
                ? appointment.payments?.[0]?.status === "PAID"
                  ? "Payment received. Waiting for the doctor to confirm this appointment."
                  : "Complete payment to keep this slot. You can retry payment any time before the booking expires."
                : "This visit is confirmed. Please arrive a few minutes before your slot."}
            </p>
          )}
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <AppointmentActions appointment={appointment} />
          <DeleteAppointmentButton appointment={appointment} />
        </div>
        <Link
          href={`/dashboard/book?doctor=${doctor.id}`}
          className={cn(buttonVariants({ variant: "ghost" }))}
        >
          Book again
        </Link>
      </div>
    </div>
  );
}
