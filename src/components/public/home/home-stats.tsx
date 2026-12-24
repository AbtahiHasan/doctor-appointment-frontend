"use client";

import { usePublicStats } from "@/hooks/use-public";

export function HomeStats() {
  const query = usePublicStats();

  const stats = [
    {
      value: query.data ? String(query.data.doctors) : "—",
      label: "Verified specialists",
    },
    {
      value: query.data ? String(query.data.specializations) : "—",
      label: "Specialties covered",
    },
    { value: "7", label: "Days a week" },
    { value: "Free", label: "To book online" },
  ];

  return (
    <div className="grid grid-cols-2 gap-y-8 border-b border-[#E3DDD0] py-10 sm:grid-cols-4 sm:gap-y-0">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="sm:border-l sm:border-[#E3DDD0] sm:pl-8 sm:first:border-l-0 sm:first:pl-0"
        >
          <p className="font-display text-4xl leading-none font-medium tracking-tight text-[#10151D]">
            {stat.value}
          </p>
          <p className="mt-2 font-mono text-[10px] tracking-[0.14em] text-[#6B7280] uppercase">
            {stat.label}
          </p>
        </div>
      ))}
    </div>
  );
}
