"use client";

import Link from "next/link";
import { AppointmentStatusBadge } from "@/components/appointment-status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useCancelAppointment, useMyAppointments } from "@/hooks/use-patient";
import { ApiError } from "@/lib/api";
import { formatDate, formatFee, formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function MyAppointmentsPage() {
  const appointmentsQuery = useMyAppointments();
  const cancelMutation = useCancelAppointment();

  const appointments = appointmentsQuery.data ?? [];

  function handleCancel(id: string) {
    if (!window.confirm("Cancel this appointment? The slot will become available again.")) {
      return;
    }
    cancelMutation.mutate(id);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          My appointments
        </h1>
        <p className="text-sm text-muted-foreground">
          All your bookings, newest first.
        </p>
      </div>

      {cancelMutation.isError && (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {cancelMutation.error instanceof ApiError
            ? cancelMutation.error.message
            : "Could not cancel the appointment."}
        </p>
      )}

      {appointmentsQuery.isPending ? (
        <p className="text-sm text-muted-foreground">Loading appointments…</p>
      ) : appointmentsQuery.isError ? (
        <p className="text-sm text-destructive">
          Could not load appointments. Please refresh the page.
        </p>
      ) : appointments.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-start gap-3 py-8">
            <p className="text-sm text-muted-foreground">
              You have not booked any appointment yet.
            </p>
            <Link href="/dashboard/book" className={cn(buttonVariants())}>
              Book an appointment
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {appointments.map((a) => {
            const doctor = a.slot.doctor_profile;
            const cancellable =
              a.status === "PENDING" || a.status === "CONFIRMED";
            return (
              <Card key={a.id}>
                <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div className="space-y-1">
                    <p className="font-medium">
                      {doctor.user.name}{" "}
                      <span className="font-normal text-muted-foreground">
                        · {doctor.specialization.name}
                      </span>
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(a.slot.slot_date)},{" "}
                      {formatTime(a.slot.start_time)} –{" "}
                      {formatTime(a.slot.end_time)} ·{" "}
                      {formatFee(a.consultation_fee)}
                    </p>
                    {a.reason && (
                      <p className="text-sm text-muted-foreground">
                        Reason: {a.reason}
                      </p>
                    )}
                    {a.status === "REJECTED" && a.rejection_reason && (
                      <p className="text-sm text-destructive">
                        Rejected: {a.rejection_reason}
                      </p>
                    )}
                    {a.status === "CANCELLED" && a.cancellation_reason && (
                      <p className="text-sm text-muted-foreground">
                        Cancellation: {a.cancellation_reason}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <AppointmentStatusBadge status={a.status} />
                    {cancellable && (
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={
                          cancelMutation.isPending &&
                          cancelMutation.variables === a.id
                        }
                        onClick={() => handleCancel(a.id)}
                      >
                        Cancel
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
