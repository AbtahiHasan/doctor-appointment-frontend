"use client";

import Link from "next/link";
import { AppointmentStatusBadge } from "@/components/appointment-status-badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useMyAppointments, usePatientProfile } from "@/hooks/use-patient";
import type { Appointment } from "@/lib/api";
import { formatDate, formatFee, formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";

function isUpcoming(a: Appointment): boolean {
  return (
    (a.status === "PENDING" || a.status === "CONFIRMED") &&
    a.slot.slot_date.slice(0, 10) >= new Date().toISOString().slice(0, 10)
  );
}

export default function PatientOverviewPage() {
  const appointmentsQuery = useMyAppointments();
  const profileQuery = usePatientProfile();

  const appointments = appointmentsQuery.data ?? [];
  const upcoming = appointments
    .filter(isUpcoming)
    .sort((a, b) =>
      `${a.slot.slot_date}${a.slot.start_time}`.localeCompare(
        `${b.slot.slot_date}${b.slot.start_time}`,
      ),
    );
  const next = upcoming[0];
  const completedCount = appointments.filter(
    (a) => a.status === "COMPLETED",
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
          <p className="text-sm text-muted-foreground">
            {profileQuery.data
              ? `Signed in as ${profileQuery.data.user.name}`
              : "Your appointments at a glance."}
          </p>
        </div>
        <Link href="/dashboard/book" className={cn(buttonVariants())}>
          Book appointment
        </Link>
      </div>

      {appointmentsQuery.isPending ? (
        <p className="text-sm text-muted-foreground">Loading appointments…</p>
      ) : appointmentsQuery.isError ? (
        <p className="text-sm text-destructive">
          Could not load appointments. Please refresh the page.
        </p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Upcoming
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-semibold">{upcoming.length}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Completed
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-semibold">{completedCount}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total appointments
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-semibold">{appointments.length}</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Next appointment</CardTitle>
            </CardHeader>
            <CardContent>
              {next ? (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1">
                    <p className="font-medium">
                      {next.slot.doctor_profile.user.name} —{" "}
                      {next.slot.doctor_profile.specialization.name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(next.slot.slot_date)},{" "}
                      {formatTime(next.slot.start_time)} –{" "}
                      {formatTime(next.slot.end_time)} ·{" "}
                      {formatFee(next.consultation_fee)}
                    </p>
                  </div>
                  <AppointmentStatusBadge status={next.status} />
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-muted-foreground">
                    You have no upcoming appointments.
                  </p>
                  <Link
                    href="/dashboard/book"
                    className={cn(buttonVariants({ variant: "outline" }))}
                  >
                    Book one now
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
