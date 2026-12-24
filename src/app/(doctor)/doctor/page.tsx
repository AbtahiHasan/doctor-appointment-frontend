"use client";

import Link from "next/link";
import { AppointmentStatusBadge } from "@/components/appointment-status-badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useDoctorAppointments, useMyDoctorProfile } from "@/hooks/use-doctor";
import { formatDate, formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function DoctorOverviewPage() {
  const profileQuery = useMyDoctorProfile();
  const appointmentsQuery = useDoctorAppointments({ limit: 100 });

  const appointments = appointmentsQuery.data?.items ?? [];
  const today = new Date().toISOString().slice(0, 10);
  const todayCount = appointments.filter(
    (a) => a.slot.slot_date.slice(0, 10) === today,
  ).length;
  const pendingCount = appointments.filter(
    (a) => a.status === "PENDING",
  ).length;
  const upcoming = appointments
    .filter(
      (a) =>
        (a.status === "PENDING" || a.status === "CONFIRMED") &&
        a.slot.slot_date.slice(0, 10) >= today,
    )
    .sort((a, b) =>
      `${a.slot.slot_date}${a.slot.start_time}`.localeCompare(
        `${b.slot.slot_date}${b.slot.start_time}`,
      ),
    );
  const next = upcoming[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
          <p className="text-sm text-muted-foreground">
            {profileQuery.data
              ? `${profileQuery.data.user.name} · ${profileQuery.data.specialization.name}`
              : "Your practice at a glance."}
          </p>
        </div>
        <Link href="/doctor/availability" className={cn(buttonVariants())}>
          Manage availability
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
                  Today
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-semibold">{todayCount}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Pending confirmation
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-semibold">{pendingCount}</p>
              </CardContent>
            </Card>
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
                      {next.patient?.user.name ?? "Patient"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(next.slot.slot_date)},{" "}
                      {formatTime(next.slot.start_time)} –{" "}
                      {formatTime(next.slot.end_time)}
                      {next.reason ? ` · ${next.reason}` : ""}
                    </p>
                  </div>
                  <AppointmentStatusBadge status={next.status} />
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-muted-foreground">
                    No upcoming appointments. Make sure your availability and
                    slots are set up.
                  </p>
                  <Link
                    href="/doctor/slots"
                    className={cn(buttonVariants({ variant: "outline" }))}
                  >
                    Generate slots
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
