"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { specialtyIcon } from "@/components/public/specialty";
import { usePublicSpecializations } from "@/hooks/use-public";

export function SpecialtyGrid({ limit }: { limit?: number }) {
  const query = usePublicSpecializations();
  const items = (query.data ?? []).slice(0, limit);

  if (query.isPending) {
    return (
      <div className="grid gap-x-10 border-t border-[#E3DDD0] md:grid-cols-2">
        {Array.from({ length: limit ?? 6 }).map((_, index) => (
          <div
            key={index}
            className="flex items-center gap-4 border-b border-[#E3DDD0] py-5"
          >
            <div className="size-10 animate-pulse bg-[#EFE9DD]" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-1/2 animate-pulse rounded bg-[#EFE9DD]" />
              <div className="h-2.5 w-1/3 animate-pulse rounded bg-[#EFE9DD]" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (query.isError) {
    return (
      <p className="border-y border-[#E3DDD0] py-5 text-sm text-[#5B6472]">
        Could not load specialties right now. Please refresh the page.
      </p>
    );
  }

  return (
    <div className="grid gap-x-10 border-t border-[#E3DDD0] md:grid-cols-2">
      {items.map((specialization, index) => {
        const Icon = specialtyIcon(specialization.name);
        return (
          <Link
            key={specialization.id}
            href={`/doctors?specialization=${specialization.id}`}
            className="group flex items-center gap-4 border-b border-[#E3DDD0] py-5"
          >
            <span className="font-mono text-[10px] text-[#B45309]">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="flex size-10 shrink-0 items-center justify-center border border-[#E3DDD0] bg-white text-[#0F766E] transition-colors group-hover:border-[#10151d]/40 group-hover:bg-[#10151D] group-hover:text-[#FAF8F2]">
              <Icon className="size-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="font-display block truncate text-xl font-medium tracking-tight text-[#10151D] transition-colors group-hover:text-[#0F766E]">
                {specialization.name}
              </span>
              <span className="mt-0.5 block font-mono text-[10px] tracking-[0.12em] text-[#8A8172] uppercase">
                {specialization.doctor_count === 0
                  ? "Doctors joining soon"
                  : `${specialization.doctor_count} doctor${
                      specialization.doctor_count === 1 ? "" : "s"
                    } available`}
              </span>
              {specialization.description && (
                <span className="mt-1.5 line-clamp-2 block text-sm text-[#5B6472]">
                  {specialization.description}
                </span>
              )}
            </span>
            <ArrowUpRight className="size-4 shrink-0 text-[#B8B0A1] transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#0F766E]" />
          </Link>
        );
      })}
    </div>
  );
}
