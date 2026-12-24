"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarPlus,
  Clock,
  Search,
  Stethoscope,
} from "lucide-react";
import { AppointmentStatusBadge, PaymentStatusBadge } from "@/components/appointment-status-badge";
import { AppointmentActions } from "@/components/patient/appointment-actions";
import { Avatar } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyAppointments } from "@/hooks/use-patient";
import type { Appointment } from "@/lib/api";
import {
  formatDateLong,
  formatFee,
  formatTimeLabel,
  todayISO,
} from "@/lib/format";
import { cn } from "@/lib/utils";

type TabValue = "upcoming" | "past" | "cancelled";

function isUpcoming(a: Appointment) {
  return (
    (a.status === "PENDING" || a.status === "CONFIRMED") &&
    a.slot.slot_date.slice(0, 10) >= todayISO()
  );
}

function sortByDate(items: Appointment[], direction: "asc" | "desc") {
  return [...items].sort((a, b) => {
    const left = `${a.slot.slot_date}${a.slot.start_time}`;
    const right = `${b.slot.slot_date}${b.slot.start_time}`;
    return direction === "asc"
      ? left.localeCompare(right)
      : right.localeCompare(left);
  });
}

function AppointmentCard({ appointment }: { appointment: Appointment }) {
  const doctor = appointment.slot.doctor_profile;
  return (
    <article className="overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/8 transition-shadow hover:shadow-card">
      <div className="flex flex-wrap items-start gap-4 p-4 sm:p-5">
        <Avatar
          name={doctor.user.name}
          src={doctor.user.avatar_url}
          size="lg"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/dashboard/appointments/${appointment.id}`}
              className="text-base font-semibold tracking-tight hover:text-primary"
            >
              {doctor.user.name}
            </Link>
            <AppointmentStatusBadge status={appointment.status} />
            {appointment.payments?.[0] && (
              <PaymentStatusBadge status={appointment.payments[0].status} />
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            {doctor.specialization.name} ·{" "}
            {formatFee(appointment.consultation_fee)}
          </p>
          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <CalendarPlus className="size-4 text-primary" />
              {formatDateLong(appointment.slot.slot_date)}
            </span>
            <span className="inline-flex items-center gap-1.5 text-muted-foreground">
              <Clock className="size-4" />
              {formatTimeLabel(appointment.slot.start_time)} –{" "}
              {formatTimeLabel(appointment.slot.end_time)}
            </span>
          </p>
          {appointment.reason && (
            <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
              <span className="font-medium text-foreground">Reason: </span>
              {appointment.reason}
            </p>
          )}
          {appointment.status === "REJECTED" &&
            appointment.rejection_reason && (
              <p className="mt-2 rounded-lg bg-rose-50 px-2.5 py-1.5 text-sm text-rose-700">
                Rejected: {appointment.rejection_reason}
              </p>
            )}
          {appointment.status === "CANCELLED" &&
            appointment.cancellation_reason && (
              <p className="mt-2 text-sm text-muted-foreground">
                Cancellation note: {appointment.cancellation_reason}
              </p>
            )}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-muted/30 px-4 py-2.5 sm:px-5">
        <Link
          href={`/dashboard/appointments/${appointment.id}`}
          className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          View details
          <ArrowRight className="size-3.5" />
        </Link>
        <AppointmentActions appointment={appointment} compact />
      </div>
    </article>
  );
}

export default function MyAppointmentsPage() {
  const [tab, setTab] = useState<TabValue>("upcoming");
  const [searchInput, setSearchInput] = useState("");
  const query = useMyAppointments({ limit: 100 });

  const appointments = useMemo(
    () => query.data?.items ?? [],
    [query.data],
  );
  const search = searchInput.trim().toLowerCase();

  const grouped = useMemo(() => {
    const matches = (a: Appointment) =>
      !search ||
      a.slot.doctor_profile.user.name.toLowerCase().includes(search) ||
      a.slot.doctor_profile.specialization.name
        .toLowerCase()
        .includes(search);

    return {
      upcoming: sortByDate(
        appointments.filter((a) => isUpcoming(a) && matches(a)),
        "asc",
      ),
      past: sortByDate(
        appointments.filter(
          (a) =>
            !isUpcoming(a) &&
            a.status !== "CANCELLED" &&
            matches(a),
        ),
        "desc",
      ),
      cancelled: sortByDate(
        appointments.filter(
          (a) => a.status === "CANCELLED" && matches(a),
        ),
        "desc",
      ),
    };
  }, [appointments, search]);

  const visible = grouped[tab];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-primary">My care</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            My appointments
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track upcoming visits, review history, and manage bookings.
          </p>
        </div>
        <Link
          href="/dashboard/find-doctor"
          className={cn(buttonVariants(), "h-10 gap-2 px-4")}
        >
          <CalendarPlus className="size-4" />
          Book appointment
        </Link>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          value={tab}
          onValueChange={(value) => setTab(value as TabValue)}
        >
          <TabsList>
            <TabsTrigger value="upcoming">
              Upcoming
              {grouped.upcoming.length > 0 && (
                <span className="rounded-full bg-blue-100 px-1.5 text-[10px] font-semibold text-blue-700">
                  {grouped.upcoming.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="past">Past</TabsTrigger>
            <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="relative sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search by doctor"
            className="h-10 pl-9"
          />
        </div>
      </div>

      {query.isError ? (
        <div className="rounded-2xl bg-destructive/10 px-5 py-8 text-center">
          <p className="font-medium text-destructive">
            Could not load appointments
          </p>
          <p className="mt-1 text-sm text-destructive/80">
            Please refresh the page and try again.
          </p>
        </div>
      ) : query.isPending ? (
        <div className="space-y-3">
          <Skeleton className="h-36 rounded-2xl" />
          <Skeleton className="h-36 rounded-2xl" />
          <Skeleton className="h-36 rounded-2xl" />
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-2xl bg-card px-6 py-14 text-center ring-1 ring-foreground/8">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Stethoscope className="size-6" />
          </span>
          <h2 className="mt-4 font-semibold">
            {search
              ? "No appointments match your search"
              : tab === "upcoming"
                ? "No upcoming appointments"
                : tab === "past"
                  ? "No past appointments yet"
                  : "No cancelled appointments"}
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
            {tab === "upcoming"
              ? "Book a visit with a verified specialist to get started."
              : "Appointments will appear here as your care history grows."}
          </p>
          {tab === "upcoming" && (
            <Link
              href="/dashboard/find-doctor"
              className={cn(buttonVariants(), "mt-5")}
            >
              Find a doctor
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((appointment) => (
            <AppointmentCard
              key={appointment.id}
              appointment={appointment}
            />
          ))}
        </div>
      )}
    </div>
  );
}
