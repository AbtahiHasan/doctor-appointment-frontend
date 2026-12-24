"use client";

import Link from "next/link";
import {
  ArrowRight,
  Bell,
  CalendarCheck,
  CalendarPlus,
  CheckCircle2,
  Clock,
  FileText,
  Search,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { AppointmentStatusBadge } from "@/components/appointment-status-badge";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyAppointments, useNotifications, usePatientProfile } from "@/hooks/use-patient";
import type { Appointment } from "@/lib/api";
import {
  formatDateLong,
  formatFee,
  formatRelativeTime,
  formatTimeLabel,
  isUpcomingAppointment,
} from "@/lib/format";
import { cn } from "@/lib/utils";

const QUICK_ACTIONS = [
  {
    href: "/dashboard/find-doctor",
    label: "Find a doctor",
    description: "Browse verified specialists",
    icon: Search,
    tone: "bg-blue-50 text-blue-600",
  },
  {
    href: "/dashboard/appointments",
    label: "My appointments",
    description: "Track and manage visits",
    icon: CalendarCheck,
    tone: "bg-teal-50 text-teal-600",
  },
  {
    href: "/dashboard/profile",
    label: "Update profile",
    description: "Keep your details current",
    icon: FileText,
    tone: "bg-violet-50 text-violet-600",
  },
];

function isActive(a: Appointment) {
  return (
    (a.status === "PENDING" || a.status === "CONFIRMED") &&
    isUpcomingAppointment(a.slot.slot_date)
  );
}

function StatTile({
  label,
  value,
  icon: Icon,
  tone,
  loading,
}: {
  label: string;
  value: number;
  icon: typeof CalendarCheck;
  tone: string;
  loading?: boolean;
}) {
  return (
    <div className="rounded-2xl bg-card p-4 ring-1 ring-foreground/8 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{label}</p>
        <span
          className={cn(
            "flex size-8 items-center justify-center rounded-lg",
            tone,
          )}
        >
          <Icon className="size-4" />
        </span>
      </div>
      {loading ? (
        <Skeleton className="mt-2 h-8 w-12" />
      ) : (
        <p className="mt-1.5 text-3xl font-bold tracking-tight">{value}</p>
      )}
    </div>
  );
}

export default function PatientOverviewPage() {
  const appointmentsQuery = useMyAppointments({ limit: 100 });
  const profileQuery = usePatientProfile();
  const notificationsQuery = useNotifications();

  const appointments = appointmentsQuery.data?.items ?? [];
  const upcoming = appointments
    .filter(isActive)
    .sort((a, b) =>
      `${a.slot.slot_date}${a.slot.start_time}`.localeCompare(
        `${b.slot.slot_date}${b.slot.start_time}`,
      ),
    );
  const next = upcoming[0];
  const completedCount = appointments.filter(
    (a) => a.status === "COMPLETED",
  ).length;
  const pendingCount = appointments.filter((a) => a.status === "PENDING").length;
  const recentNotifications = (notificationsQuery.data ?? []).slice(0, 3);
  const unreadCount = (notificationsQuery.data ?? []).filter(
    (n) => !n.is_read,
  ).length;
  const name = profileQuery.data?.user.name;

  const loading = appointmentsQuery.isPending;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-primary">Patient dashboard</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            {name ? `Welcome back, ${name.split(" ")[0]}` : "Welcome back"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Here is what is happening with your care.
          </p>
        </div>
        <Link
          href="/dashboard/book"
          className={cn(buttonVariants(), "h-10 gap-2 px-4")}
        >
          <CalendarPlus className="size-4" />
          Book appointment
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <StatTile
          label="Upcoming visits"
          value={upcoming.length}
          icon={CalendarCheck}
          tone="bg-blue-50 text-blue-600"
          loading={loading}
        />
        <StatTile
          label="Awaiting confirmation"
          value={pendingCount}
          icon={Clock}
          tone="bg-amber-50 text-amber-600"
          loading={loading}
        />
        <StatTile
          label="Completed visits"
          value={completedCount}
          icon={CheckCircle2}
          tone="bg-teal-50 text-teal-600"
          loading={loading}
        />
      </div>

      {/* Next appointment */}
      {loading ? (
        <Skeleton className="h-56 rounded-2xl" />
      ) : next ? (
        <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 to-teal-600 p-px shadow-card">
          <div className="rounded-[calc(1rem-1px)] bg-card">
            <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3">
              <p className="flex items-center gap-2 text-sm font-semibold">
                <Sparkles className="size-4 text-primary" />
                Your next appointment
              </p>
              <AppointmentStatusBadge status={next.status} />
            </div>
            <div className="grid gap-5 p-5 sm:grid-cols-[auto_1fr_auto] sm:items-center">
              <Avatar
                name={next.slot.doctor_profile.user.name}
                src={next.slot.doctor_profile.user.avatar_url}
                size="xl"
                className="size-16"
                ring
              />
              <div className="min-w-0 space-y-1">
                <p className="text-lg font-semibold tracking-tight">
                  {next.slot.doctor_profile.user.name}
                </p>
                <p className="text-sm text-muted-foreground">
                  {next.slot.doctor_profile.specialization.name}
                </p>
                <p className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-sm">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <CalendarCheck className="size-4 text-primary" />
                    {formatDateLong(next.slot.slot_date)}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                    <Clock className="size-4" />
                    {formatTimeLabel(next.slot.start_time)} –{" "}
                    {formatTimeLabel(next.slot.end_time)}
                  </span>
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <Link
                  href={`/dashboard/appointments/${next.id}`}
                  className={cn(buttonVariants(), "h-9 px-4")}
                >
                  View details
                </Link>
                <Link
                  href={`/dashboard/book?doctor=${next.slot.doctor_profile.id}`}
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    "h-9 px-4",
                  )}
                >
                  Book again
                </Link>
              </div>
            </div>
            {next.reason && (
              <div className="border-t border-border bg-muted/40 px-5 py-3 text-sm">
                <span className="text-muted-foreground">Reason: </span>
                {next.reason}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl bg-card p-6 ring-1 ring-foreground/8">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-primary">
              <Stethoscope className="size-6" />
            </span>
            <div className="flex-1">
              <h2 className="font-semibold tracking-tight">
                No upcoming appointments
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Find a verified specialist and pick an open slot that works for
                you.
              </p>
            </div>
            <Link
              href="/dashboard/find-doctor"
              className={cn(buttonVariants(), "shrink-0")}
            >
              Find a doctor
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        {/* Recent activity */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold tracking-tight">
              Recent appointments
            </h2>
            <Link
              href="/dashboard/appointments"
              className="text-sm font-medium text-primary hover:underline"
            >
              View all
            </Link>
          </div>

          {loading ? (
            <div className="space-y-2">
              <Skeleton className="h-20 rounded-xl" />
              <Skeleton className="h-20 rounded-xl" />
            </div>
          ) : appointments.length === 0 ? (
            <div className="rounded-2xl bg-card px-5 py-8 text-center ring-1 ring-foreground/8">
              <p className="text-sm text-muted-foreground">
                Your appointment history will appear here after your first
                booking.
              </p>
            </div>
          ) : (
            <ul className="space-y-2">
              {appointments.slice(0, 4).map((appointment) => (
                <li key={appointment.id}>
                  <Link
                    href={`/dashboard/appointments/${appointment.id}`}
                    className="flex items-center gap-3 rounded-xl bg-card p-3.5 ring-1 ring-foreground/8 transition-all hover:shadow-card hover:ring-primary/20"
                  >
                    <Avatar
                      name={appointment.slot.doctor_profile.user.name}
                      src={appointment.slot.doctor_profile.user.avatar_url}
                      size="lg"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">
                        {appointment.slot.doctor_profile.user.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {formatDateLong(appointment.slot.slot_date)} ·{" "}
                        {formatTimeLabel(appointment.slot.start_time)}
                      </p>
                    </div>
                    <AppointmentStatusBadge status={appointment.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Side column */}
        <div className="space-y-6">
          <div className="space-y-3">
            <h2 className="text-base font-semibold tracking-tight">
              Quick actions
            </h2>
            <div className="space-y-2">
              {QUICK_ACTIONS.map((action) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={action.href}
                    href={action.href}
                    className="flex items-center gap-3 rounded-xl bg-card p-3.5 ring-1 ring-foreground/8 transition-all hover:shadow-card hover:ring-primary/20"
                  >
                    <span
                      className={cn(
                        "flex size-9 shrink-0 items-center justify-center rounded-lg",
                        action.tone,
                      )}
                    >
                      <Icon className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold">
                        {action.label}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {action.description}
                      </span>
                    </span>
                    <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-semibold tracking-tight">
                Notifications
                {unreadCount > 0 && (
                  <Badge variant="secondary" className="bg-blue-50 text-blue-700">
                    {unreadCount} new
                  </Badge>
                )}
              </h2>
              <Link
                href="/dashboard/notifications"
                className="text-sm font-medium text-primary hover:underline"
              >
                See all
              </Link>
            </div>
            {notificationsQuery.isPending ? (
              <Skeleton className="h-24 rounded-xl" />
            ) : recentNotifications.length === 0 ? (
              <div className="rounded-xl bg-card px-5 py-6 text-center ring-1 ring-foreground/8">
                <Bell className="mx-auto size-5 text-muted-foreground" />
                <p className="mt-2 text-sm text-muted-foreground">
                  You are all caught up.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-border overflow-hidden rounded-xl bg-card ring-1 ring-foreground/8">
                {recentNotifications.map((notification) => (
                  <li key={notification.id}>
                    <Link
                      href="/dashboard/notifications"
                      className="flex gap-3 px-4 py-3 transition-colors hover:bg-muted/50"
                    >
                      <span
                        className={cn(
                          "mt-1.5 size-2 shrink-0 rounded-full",
                          notification.is_read ? "bg-border" : "bg-primary",
                        )}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {notification.title}
                        </p>
                        <p className="line-clamp-2 text-xs text-muted-foreground">
                          {notification.message}
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          {formatRelativeTime(notification.created_at)}
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
        <CheckCircle2 className="size-3.5 text-secondary" />
        Consultation fees are paid at the clinic ·{" "}
        {next ? formatFee(next.consultation_fee) : "No payment needed to book"}
      </p>
    </div>
  );
}
