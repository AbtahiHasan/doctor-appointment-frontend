"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { usePublicSpecializations } from "@/hooks/use-public";

export function SpecialtyIndex({ limit = 8 }: { limit?: number }) {
  const query = usePublicSpecializations();
  const items = [...(query.data ?? [])]
    .sort((a, b) => b.doctor_count - a.doctor_count)
    .slice(0, limit);

  if (query.isPending) {
    return (
      <div className="grid gap-x-10 border-t border-[#E3DDD0] md:grid-cols-2">
        {Array.from({ length: limit }).map((_, index) => (
          <div
            key={index}
            className="flex items-center gap-4 border-b border-[#E3DDD0] py-5"
          >
            <div className="h-3 w-5 animate-pulse rounded bg-[#EFE9DD]" />
            <div className="h-5 w-2/3 animate-pulse rounded bg-[#EFE9DD]" />
          </div>
        ))}
      </div>
    );
  }

  if (query.isError) {
    return (
      <p className="border-y border-[#E3DDD0] py-5 text-sm text-[#6B7280]">
        Specialties could not load right now. Please refresh the page.
      </p>
    );
  }

  return (
    <div className="grid gap-x-10 border-t border-[#E3DDD0] md:grid-cols-2">
      {items.map((specialization, index) => (
        <Link
          key={specialization.id}
          href={`/doctors?specialization=${specialization.id}`}
          className="group flex items-center gap-4 border-b border-[#E3DDD0] py-5"
        >
          <span className="font-mono text-[11px] text-[#B45309]">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="font-display min-w-0 flex-1 truncate text-xl font-medium tracking-tight text-[#10151D] transition-colors group-hover:text-[#0F766E] sm:text-2xl">
            {specialization.name}
          </span>
          <span className="hidden shrink-0 font-mono text-[10px] tracking-[0.1em] text-[#8A8172] uppercase sm:inline">
            {specialization.doctor_count}{" "}
            {specialization.doctor_count === 1 ? "doctor" : "doctors"}
          </span>
          <ArrowUpRight className="size-4 shrink-0 text-[#B8B0A1] transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#0F766E]" />
        </Link>
      ))}
    </div>
  );
}
