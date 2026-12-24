"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { doctorBookHref } from "@/components/public/doctor-card";
import { Avatar } from "@/components/ui/avatar";
import { usePublicDoctors } from "@/hooks/use-public";
import type { PublicDoctorSummary } from "@/lib/api";
import { formatDateShort, formatFee } from "@/lib/format";

function DoctorColumn({
  doctor,
  index,
}: {
  doctor: PublicDoctorSummary;
  index: number;
}) {
  return (
    <article className="flex flex-col border-t border-[#10151D] pt-5 lg:border-t-0 lg:pt-0">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-mono text-[10px] tracking-[0.16em] text-[#B45309] uppercase">
            {String(index + 1).padStart(2, "0")} — {doctor.specialization.name}
          </p>
          <h3 className="font-display mt-2 truncate text-2xl font-medium tracking-tight text-[#10151D]">
            {doctor.user.name}
          </h3>
          <p className="mt-1 line-clamp-2 text-sm text-[#6B7280]">
            {doctor.qualification ?? "Qualification not listed"}
          </p>
        </div>
        <Avatar
          name={doctor.user.name}
          src={doctor.user.avatar_url}
          size="xl"
          className="size-14 bg-[#EFE8DA] text-[#7C2D12]"
        />
      </div>

      <dl className="mt-5 space-y-2.5 border-t border-[#E3DDD0] pt-4 text-sm">
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-[#8A8172]">Consultation</dt>
          <dd className="font-medium text-[#10151D]">
            {formatFee(doctor.consultation_fee)}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-[#8A8172]">Experience</dt>
          <dd className="font-medium text-[#10151D]">
            {doctor.experience_years !== null
              ? `${doctor.experience_years} years`
              : "Not listed"}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-[#8A8172]">Next open day</dt>
          <dd className="font-medium text-[#0F766E]">
            {doctor.next_available_date
              ? formatDateShort(doctor.next_available_date)
              : "Ask the clinic"}
          </dd>
        </div>
      </dl>

      <div className="mt-5 flex items-center gap-5 text-sm">
        <Link
          href={`/doctors/${doctor.id}`}
          className="font-medium text-[#0F766E] underline-offset-4 hover:underline"
        >
          View profile
        </Link>
        <Link
          href={doctorBookHref(doctor.id)}
          className="ml-auto inline-flex items-center gap-1 font-medium text-[#1D4ED8] underline-offset-4 hover:underline"
        >
          Book
          <ArrowUpRight className="size-3.5" />
        </Link>
      </div>
    </article>
  );
}

export function DoctorRoster() {
  const query = usePublicDoctors({ sort: "experience_desc", limit: 3 });
  const doctors = query.data?.items ?? [];

  if (query.isPending) {
    return (
      <div className="grid gap-10 lg:grid-cols-3 lg:gap-0 lg:divide-x lg:divide-[#E3DDD0]">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="border-t border-[#E3DDD0] pt-5 lg:border-t-0 lg:px-8 lg:first:pl-0 lg:last:pr-0"
          >
            <div className="h-3 w-1/2 animate-pulse rounded bg-[#F1ECE2]" />
            <div className="mt-3 h-7 w-2/3 animate-pulse rounded bg-[#F1ECE2]" />
            <div className="mt-6 h-24 animate-pulse rounded bg-[#F7F4EC]" />
          </div>
        ))}
      </div>
    );
  }

  if (query.isError || doctors.length === 0) {
    return (
      <p className="border-y border-[#E3DDD0] py-6 text-sm text-[#6B7280]">
        Doctor profiles could not load right now. Please refresh the page.
      </p>
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-3 lg:gap-0 lg:divide-x lg:divide-[#E3DDD0]">
      {doctors.map((doctor, index) => (
        <div
          key={doctor.id}
          className="lg:px-8 lg:first:pl-0 lg:last:pr-0"
        >
          <DoctorColumn doctor={doctor} index={index} />
        </div>
      ))}
    </div>
  );
}
