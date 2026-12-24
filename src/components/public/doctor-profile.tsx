"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  Clock,
  GraduationCap,
  Languages,
  MapPin,
  Wallet,
} from "lucide-react";
import { doctorBookHref } from "@/components/public/doctor-card";
import { Avatar } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMe } from "@/hooks/use-auth";
import { usePublicDoctor } from "@/hooks/use-public";
import {
  WEEKDAY_NAMES,
  formatDate,
  formatFee,
  formatTimeLabel,
} from "@/lib/format";
import { cn } from "@/lib/utils";

export function DoctorProfile({ id }: { id: string }) {
  const query = usePublicDoctor(id);
  const me = useMe();
  const doctor = query.data;

  if (query.isPending) {
    return (
      <div className="page-container py-12">
        <Skeleton className="h-4 w-32 rounded-none" />
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.55fr_1fr]">
          <Skeleton className="h-96 rounded-none" />
          <Skeleton className="h-72 rounded-none" />
        </div>
      </div>
    );
  }

  if (query.isError || !doctor) {
    return (
      <div className="page-container py-24 text-center">
        <p className="font-mono text-[10px] tracking-[0.2em] text-[#9A3412] uppercase">
          404 · Profile
        </p>
        <h1 className="font-display mt-3 text-3xl font-medium tracking-tight text-[#10151D]">
          Doctor not found
        </h1>
        <p className="mt-2 text-[#5B6472]">
          This profile may have been removed or is not available.
        </p>
        <Link
          href="/doctors"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "mt-6 rounded-none border-[#10151d]/25",
          )}
        >
          <ArrowLeft className="size-4" />
          Back to doctors
        </Link>
      </div>
    );
  }

  const name = doctor.user.name;
  const bookHref =
    me.data?.role === "PATIENT"
      ? `/dashboard/book?doctor=${doctor.id}`
      : doctorBookHref(doctor.id);
  const facts = [
    {
      icon: Wallet,
      label: "Consultation",
      value: formatFee(doctor.consultation_fee),
    },
    {
      icon: CalendarCheck,
      label: "Next available",
      value: doctor.next_available_date
        ? formatDate(doctor.next_available_date)
        : "Call to book",
    },
    {
      icon: GraduationCap,
      label: "Experience",
      value:
        doctor.experience_years !== null
          ? `${doctor.experience_years} years`
          : "—",
    },
    {
      icon: Clock,
      label: "Slot length",
      value: doctor.availability[0]
        ? `${doctor.availability[0].slot_duration_minutes} min`
        : "—",
    },
  ];

  return (
    <>
      {/* Profile masthead */}
      <section className="border-b border-[#E3DDD0]">
        <div className="page-container py-8 sm:py-12">
          <Link
            href="/doctors"
            className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] text-[#8A8172] uppercase transition-colors hover:text-[#10151D]"
          >
            <ArrowLeft className="size-3.5" />
            All doctors
          </Link>

          <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-start">
            <Avatar
              name={name}
              src={doctor.user.avatar_url}
              size="xl"
              className="size-20 rounded-none bg-[#EFE8DA] text-xl text-[#7C2D12]"
            />
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[10px] tracking-[0.18em] text-[#B45309] uppercase">
                {doctor.specialization.name}
              </p>
              <h1 className="font-display mt-2 text-[clamp(2rem,4.4vw,3.2rem)] leading-[1.03] font-semibold tracking-[-0.02em] text-[#10151D]">
                {name}
              </h1>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[#5B6472]">
                <span className="inline-flex items-center gap-1 font-mono text-[10px] tracking-[0.12em] text-[#0F766E] uppercase">
                  <BadgeCheck className="size-3.5" />
                  Verified
                </span>
                {doctor.qualification && (
                  <span className="inline-flex items-center gap-1.5">
                    <GraduationCap className="size-3.5 text-[#8A8172]" />
                    {doctor.qualification}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-3.5 text-[#8A8172]" />
                  In-person consultation
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Languages className="size-3.5 text-[#8A8172]" />
                  English, Bangla
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="page-container py-10 sm:py-12">
        <div className="grid items-start gap-10 lg:grid-cols-[1.55fr_1fr] lg:gap-12">
          <div>
            {/* Facts */}
            <dl className="grid grid-cols-2 gap-y-6 border-y border-[#E3DDD0] py-6 sm:grid-cols-4 sm:gap-y-0">
              {facts.map((fact) => {
                const Icon = fact.icon;
                return (
                  <div
                    key={fact.label}
                    className="sm:border-l sm:border-[#E3DDD0] sm:pl-5 sm:first:border-l-0 sm:first:pl-0"
                  >
                    <dt className="flex items-center gap-1.5 font-mono text-[9px] tracking-[0.12em] text-[#8A8172] uppercase">
                      <Icon className="size-3" />
                      {fact.label}
                    </dt>
                    <dd className="mt-2 text-sm font-semibold text-[#10151D]">
                      {fact.value}
                    </dd>
                  </div>
                );
              })}
            </dl>

            {/* About */}
            <section className="mt-10">
              <p className="font-mono text-[10px] tracking-[0.22em] text-[#B45309] uppercase">
                About
              </p>
              <h2 className="font-display mt-2 text-2xl font-medium tracking-tight text-[#10151D]">
                A little background
              </h2>
              <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#47505E]">
                {doctor.bio?.trim()
                  ? doctor.bio
                  : `${name} is a verified ${doctor.specialization.name.toLowerCase()} specialist${
                      doctor.qualification ? ` (${doctor.qualification})` : ""
                    }${
                      doctor.experience_years !== null
                        ? ` with ${doctor.experience_years} years of clinical experience`
                        : ""
                    }. Book an appointment online and choose from the available slots.`}
              </p>
            </section>

            {/* Schedule */}
            <section className="mt-10">
              <div className="flex items-end justify-between gap-4 border-b border-[#10151D] pb-3">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.22em] text-[#B45309] uppercase">
                    Weekly schedule
                  </p>
                  <h2 className="font-display mt-2 text-2xl font-medium tracking-tight text-[#10151D]">
                    Clinic days
                  </h2>
                </div>
                <span className="font-mono text-[10px] tracking-[0.12em] text-[#8A8172] uppercase">
                  {doctor.availability.length} day
                  {doctor.availability.length === 1 ? "" : "s"}
                </span>
              </div>

              {doctor.availability.length === 0 ? (
                <p className="border-b border-[#E3DDD0] py-5 text-sm text-[#5B6472]">
                  This doctor has not published a weekly schedule yet.
                </p>
              ) : (
                <ul>
                  {doctor.availability.map((slot) => (
                    <li
                      key={slot.id}
                      className="grid grid-cols-[1fr_auto] items-baseline gap-4 border-b border-[#E3DDD0] py-4 text-sm sm:grid-cols-[1fr_1fr_auto]"
                    >
                      <span className="font-medium text-[#10151D]">
                        {WEEKDAY_NAMES[slot.day_of_week]}
                      </span>
                      <span className="text-right text-[#5B6472] sm:text-left">
                        {formatTimeLabel(slot.start_time)} –{" "}
                        {formatTimeLabel(slot.end_time)}
                      </span>
                      <span className="hidden text-right font-mono text-[10px] tracking-[0.1em] text-[#8A8172] uppercase sm:block">
                        {slot.slot_duration_minutes} min slots
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {/* Booking panel */}
          <aside className="lg:sticky lg:top-24">
            <div className="border border-[#10151D] bg-white">
              <div className="border-b border-[#E3DDD0] p-5">
                <p className="font-mono text-[10px] tracking-[0.16em] text-[#8A8172] uppercase">
                  Consultation fee
                </p>
                <p className="font-display mt-2 text-4xl leading-none font-medium tracking-tight text-[#10151D]">
                  {formatFee(doctor.consultation_fee)}
                </p>
                <p className="mt-3 text-sm text-[#5B6472]">
                  {doctor.next_available_date
                    ? `Next slot ${formatDate(doctor.next_available_date)}`
                    : "No slots open in the next few days"}
                </p>
              </div>

              <div className="p-5">
                <Link
                  href={bookHref}
                  className={cn(
                    buttonVariants(),
                    "h-11 w-full rounded-none bg-[#10151D] hover:bg-[#0F766E]",
                  )}
                >
                  <CalendarCheck className="size-4" />
                  Book appointment
                  <ArrowRight className="ml-auto size-4" />
                </Link>
                <p className="mt-3 text-center font-mono text-[9px] tracking-[0.12em] text-[#8A8172] uppercase">
                  Free to request · Doctor confirms your slot
                </p>
              </div>

              <div className="border-t border-[#E3DDD0] bg-[#FAF8F2] p-5">
                <p className="font-mono text-[10px] tracking-[0.16em] text-[#8A8172] uppercase">
                  What happens next
                </p>
                <ol className="mt-3 space-y-3 text-sm text-[#5B6472]">
                  {[
                    "Choose an open date and time",
                    "The doctor confirms your request",
                    "Track everything from your dashboard",
                  ].map((step, index) => (
                    <li key={step} className="flex gap-3">
                      <span className="font-mono text-[10px] text-[#B45309]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
