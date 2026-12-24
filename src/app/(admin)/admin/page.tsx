"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Stethoscope,
  Tags,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { IdentityCell } from "@/components/admin/identity-cell";
import { AdminPageHeader } from "@/components/admin/page-header";
import { AppointmentStatusPill } from "@/components/admin/status-pill";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import {
  useAdminAppointments,
  useAdminDoctors,
  useAdminStats,
  useUpdateDoctorApproval,
} from "@/hooks/use-admin";
import { ApiError, type AdminStats } from "@/lib/api";
import { formatDate, formatFee, formatRelativeTime, formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";

function StatTile({
  label,
  value,
  hint,
  icon: Icon,
  href,
  highlight,
}: {
  label: string;
  value: number | string;
  hint: string;
  icon: LucideIcon;
  href: string;
  highlight?: boolean;
}) {
  return (
    <Link
      href={href}
      className="group rounded-2xl bg-card p-5 ring-1 ring-foreground/8 transition-shadow hover:shadow-[0_1px_2px_rgb(15_23_42/0.04),0_12px_32px_-24px_rgb(15_23_42/0.4)]"
    >
      <div className="flex items-start justify-between gap-2">
        <p className="flex items-center gap-1.5 text-[12px] font-medium text-muted-foreground">
          {label}
          {highlight && (
            <span className="size-1.5 rounded-full bg-amber-500" aria-hidden />
          )}
        </p>
        <Icon className="size-4 text-muted-foreground/50 transition-colors group-hover:text-muted-foreground" />
      </div>
      <p className="mt-3 text-[26px] leading-none font-semibold tracking-[-0.02em] tabular-nums">
        {value}
      </p>
      <p className="mt-2 text-[12px] text-muted-foreground">{hint}</p>
    </Link>
  );
}

const PIPELINE = [
  {
    key: "PENDING",
    label: "Pending",
    dot: "bg-amber-500",
    bar: "bg-amber-400",
    text: "text-amber-700",
  },
  {
    key: "CONFIRMED",
    label: "Confirmed",
    dot: "bg-blue-500",
    bar: "bg-blue-400",
    text: "text-blue-700",
  },
  {
    key: "COMPLETED",
    label: "Completed",
    dot: "bg-emerald-500",
    bar: "bg-emerald-400",
    text: "text-emerald-700",
  },
  {
    key: "REJECTED",
    label: "Rejected",
    dot: "bg-rose-500",
    bar: "bg-rose-400",
    text: "text-rose-700",
  },
  {
    key: "CANCELLED",
    label: "Cancelled",
    dot: "bg-slate-400",
    bar: "bg-slate-300",
    text: "text-slate-600",
  },
] as const;

function AppointmentPipeline({ stats }: { stats: AdminStats }) {
  const total = PIPELINE.reduce(
    (sum, item) => sum + stats.appointments[item.key],
    0,
  );

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <div>
          <CardTitle className="text-base">Appointment pipeline</CardTitle>
          <p className="mt-0.5 text-[12px] text-muted-foreground">
            {stats.appointments.total} bookings all-time ·{" "}
            {stats.appointments.today} today
          </p>
        </div>
        <Link
          href="/admin/appointments"
          className="flex items-center gap-1 text-[12px] font-medium text-primary hover:underline"
        >
          View all <ArrowRight className="size-3.5" />
        </Link>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex h-2 w-full gap-0.5 overflow-hidden rounded-full bg-muted">
          {total > 0 &&
            PIPELINE.map((item) =>
              stats.appointments[item.key] > 0 ? (
                <div
                  key={item.key}
                  className={cn("h-full first:rounded-l-full", item.bar)}
                  style={{
                    width: `${(stats.appointments[item.key] / total) * 100}%`,
                  }}
                  title={`${item.label}: ${stats.appointments[item.key]}`}
                />
              ) : null,
            )}
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 sm:grid-cols-5">
          {PIPELINE.map((item) => (
            <div key={item.key}>
              <p className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                <span
                  aria-hidden
                  className={cn("size-1.5 rounded-full", item.dot)}
                />
                {item.label}
              </p>
              <p
                className={cn(
                  "mt-0.5 text-lg font-semibold tabular-nums",
                  item.text,
                )}
              >
                {stats.appointments[item.key]}
              </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function ListSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className="flex items-center gap-3">
          <Skeleton className="size-8 rounded-full" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-3 w-32" />
            <Skeleton className="h-2.5 w-44" />
          </div>
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
      ))}
    </div>
  );
}

export default function AdminOverviewPage() {
  const toast = useToast();
  const statsQuery = useAdminStats();
  const pendingDoctors = useAdminDoctors({
    is_approved: false,
    limit: 5,
    sort: "newest",
  });
  const recentAppointments = useAdminAppointments({
    limit: 5,
    sort: "created_desc",
  });
  const approveMutation = useUpdateDoctorApproval();

  const stats = statsQuery.data;
  const pending = pendingDoctors.data?.items ?? [];
  const recent = recentAppointments.data?.items ?? [];

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Admin console"
        title="Overview"
        description="A live read on platform activity, approvals, and the bookings moving through today."
      />

      {statsQuery.isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="rounded-2xl bg-card p-5 ring-1 ring-foreground/8"
            >
              <Skeleton className="h-3 w-20" />
              <Skeleton className="mt-4 h-6 w-14" />
              <Skeleton className="mt-3 h-2.5 w-28" />
            </div>
          ))}
        </div>
      ) : statsQuery.isError ? (
        <p className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
          Could not load statistics. Please refresh the page.
        </p>
      ) : (
        stats && (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatTile
              label="Total users"
              value={stats.users.total}
              hint={`${stats.users.active} active accounts`}
              icon={Users}
              href="/admin/users"
            />
            <StatTile
              label="Doctors"
              value={stats.doctors.total}
              hint={
                stats.doctors.pending > 0
                  ? `${stats.doctors.pending} awaiting approval`
                  : "All profiles approved"
              }
              icon={Stethoscope}
              href="/admin/doctors"
              highlight={stats.doctors.pending > 0}
            />
            <StatTile
              label="Appointments today"
              value={stats.appointments.today}
              hint={`${stats.appointments.total} all-time`}
              icon={CalendarCheck}
              href="/admin/appointments"
            />
            <StatTile
              label="Revenue collected"
              value={formatFee(stats.payments.revenue)}
              hint={`${stats.payments.PAID} paid of ${stats.payments.total} payments`}
              icon={Wallet}
              href="/admin/payments"
            />
            <StatTile
              label="Specializations"
              value={stats.specializations}
              hint="Live on the public directory"
              icon={Tags}
              href="/admin/specializations"
            />
          </div>
        )
      )}

      {stats && <AppointmentPipeline stats={stats} />}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Awaiting approval</CardTitle>
              <p className="mt-0.5 text-[12px] text-muted-foreground">
                New practitioners who need a quick review
              </p>
            </div>
            <Link
              href="/admin/doctors?approval=pending"
              className="flex items-center gap-1 text-[12px] font-medium text-primary hover:underline"
            >
              View all <ArrowRight className="size-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            {pendingDoctors.isPending ? (
              <ListSkeleton />
            ) : pendingDoctors.isError ? (
              <p className="text-[13px] text-destructive">
                Could not load pending doctors.
              </p>
            ) : pending.length === 0 ? (
              <div className="flex flex-col items-center py-6 text-center">
                <span className="flex size-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <CheckCircle2 className="size-5" />
                </span>
                <p className="mt-3 text-sm font-medium">You&apos;re all caught up</p>
                <p className="mt-1 max-w-xs text-[12px] text-muted-foreground">
                  Every doctor on the platform has been reviewed and approved.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-border/70">
                {pending.map((doctor) => (
                  <li
                    key={doctor.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <Link
                      href={`/admin/doctors/${doctor.id}`}
                      className="min-w-0 flex-1"
                    >
                      <IdentityCell
                        name={doctor.user.name}
                        email={doctor.user.email}
                        src={doctor.user.avatar_url}
                        meta={doctor.specialization.name}
                      />
                    </Link>
                    <Button
                      size="sm"
                      disabled={approveMutation.isPending}
                      onClick={() =>
                        approveMutation.mutate(
                          { id: doctor.id, is_approved: true },
                          {
                            onSuccess: () =>
                              toast.success(
                                "Doctor approved",
                                doctor.user.name,
                              ),
                            onError: (error) =>
                              toast.error(
                                "Could not approve the doctor",
                                error instanceof ApiError
                                  ? error.message
                                  : undefined,
                              ),
                          },
                        )
                      }
                    >
                      Approve
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Latest bookings</CardTitle>
              <p className="mt-0.5 text-[12px] text-muted-foreground">
                The five most recently created appointments
              </p>
            </div>
            <Link
              href="/admin/appointments"
              className="flex items-center gap-1 text-[12px] font-medium text-primary hover:underline"
            >
              View all <ArrowRight className="size-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            {recentAppointments.isPending ? (
              <ListSkeleton />
            ) : recentAppointments.isError ? (
              <p className="text-[13px] text-destructive">
                Could not load recent appointments.
              </p>
            ) : recent.length === 0 ? (
              <div className="flex flex-col items-center py-6 text-center">
                <span className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <CalendarCheck className="size-5" />
                </span>
                <p className="mt-3 text-sm font-medium">No bookings yet</p>
                <p className="mt-1 max-w-xs text-[12px] text-muted-foreground">
                  New appointments will appear here as soon as patients book.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-border/70">
                {recent.map((appointment) => (
                  <li
                    key={appointment.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <IdentityCell
                        name={appointment.patient?.user.name ?? "Patient"}
                        src={appointment.patient?.user.avatar_url}
                        meta={`${appointment.slot.doctor_profile.user.name} · ${formatDate(appointment.slot.slot_date)}, ${formatTime(appointment.slot.start_time)}`}
                      />
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <AppointmentStatusPill status={appointment.status} />
                      <span className="text-[11px] text-muted-foreground tabular-nums">
                        {formatRelativeTime(appointment.created_at)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {stats && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[11px] text-muted-foreground">
          <span>{stats.users.patients} patient accounts</span>
          <span>{stats.users.doctors} doctor accounts</span>
          <span>{stats.users.admins} administrators</span>
        </div>
      )}
    </div>
  );
}
