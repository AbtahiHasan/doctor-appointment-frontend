"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { usePublicDoctors } from "@/hooks/use-public";
import type { PublicDoctorSummary } from "@/lib/api";
import { formatFee } from "@/lib/format";
import { cn } from "@/lib/utils";

function dateParts(iso: string) {
  const date = new Date(`${iso}T00:00:00`);
  return {
    weekday: date.toLocaleDateString("en-GB", { weekday: "short" }),
    day: String(date.getDate()).padStart(2, "0"),
    month: date.toLocaleDateString("en-GB", { month: "short" }),
  };
}

function BoardRow({ doctor }: { doctor: PublicDoctorSummary }) {
  const date = doctor.next_available_date
    ? dateParts(doctor.next_available_date)
    : null;

  return (
    <Link
      href={`/doctors/${doctor.id}`}
      className="group grid grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-4 border-b border-[#10151d]/10 px-4 py-3.5 transition-colors last:border-b-0 hover:bg-[#FAF8F2]"
    >
      <div className="border-r border-[#10151d]/10 pr-3 text-center">
        {date ? (
          <>
            <span className="block font-mono text-[10px] tracking-[0.12em] text-[#9A3412] uppercase">
              {date.weekday}
            </span>
            <span className="font-display block text-[1.4rem] leading-none font-medium text-[#10151D]">
              {date.day}
            </span>
            <span className="block font-mono text-[10px] tracking-[0.1em] text-[#6B7280] uppercase">
              {date.month}
            </span>
          </>
        ) : (
          <span className="block text-[10px] leading-relaxed text-[#6B7280]">
            Ask
            <br />
            clinic
          </span>
        )}
      </div>

      <div className="min-w-0">
        <p className="truncate text-sm font-semibold tracking-tight text-[#10151D]">
          {doctor.user.name}
        </p>
        <p className="truncate text-xs text-[#6B7280]">
          {doctor.specialization.name} · {formatFee(doctor.consultation_fee)}
        </p>
      </div>

      <ArrowUpRight className="size-4 shrink-0 text-[#9CA3AF] transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#0F766E]" />
    </Link>
  );
}

function BoardSkeleton() {
  return (
    <div className="divide-y divide-[#10151d]/10">
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="grid grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-4 px-4 py-4"
        >
          <div className="h-10 animate-pulse rounded bg-[#F1ECE2]" />
          <div className="space-y-2">
            <div className="h-3 w-2/3 animate-pulse rounded bg-[#F1ECE2]" />
            <div className="h-2.5 w-1/2 animate-pulse rounded bg-[#F1ECE2]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function AvailabilityBoard() {
  const query = usePublicDoctors({ limit: 30 });

  const doctors = [...(query.data?.items ?? [])]
    .sort((a, b) =>
      (a.next_available_date ?? "9999").localeCompare(
        b.next_available_date ?? "9999",
      ),
    )
    .slice(0, 4);

  return (
    <div className="lg:self-center lg:pt-3">
      <div className="border border-[#10151d]/15 bg-white">
        <div className="flex items-end justify-between gap-4 border-b border-[#10151D] px-4 py-3">
          <p className="font-mono text-[10px] font-medium tracking-[0.18em] text-[#6B7280] uppercase">
            Next available
          </p>
          <p className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] text-[#6B7280] uppercase">
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#0D9488]/60" />
              <span className="relative inline-flex size-1.5 rounded-full bg-[#0D9488]" />
            </span>
            Live schedule
          </p>
        </div>

        {query.isPending ? (
          <BoardSkeleton />
        ) : query.isError || doctors.length === 0 ? (
          <div className="px-5 py-8 text-center">
            <p className="text-sm text-[#6B7280]">
              Availability is updating. Open the directory to see every doctor.
            </p>
          </div>
        ) : (
          doctors.map((doctor) => <BoardRow key={doctor.id} doctor={doctor} />)
        )}

        <Link
          href="/doctors"
          className={cn(
            "flex items-center justify-between gap-3 border-t border-[#10151d]/15 px-4 py-3",
            "font-mono text-[10px] tracking-[0.16em] text-[#10151D] uppercase transition-colors hover:bg-[#FAF8F2]",
          )}
        >
          Open the full directory
          <ArrowUpRight className="size-3.5 text-[#0F766E]" />
        </Link>
      </div>

      <p className="font-display mt-4 text-sm text-[#6B7280] italic">
        Each date is the earliest open day for that doctor.
      </p>
    </div>
  );
}
