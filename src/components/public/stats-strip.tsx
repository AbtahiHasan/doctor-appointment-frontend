"use client";

import { usePublicStats } from "@/hooks/use-public";

export function StatsStrip() {
  const query = usePublicStats();
  const stats = [
    {
      value: query.data ? `${query.data.doctors}` : "—",
      label: "Verified doctors",
    },
    {
      value: query.data ? `${query.data.specializations}` : "—",
      label: "Specialties",
    },
    { value: "7 days", label: "Open every week" },
    { value: "100%", label: "Secure booking" },
  ];

  return (
    <dl className="grid grid-cols-2 gap-y-8 border-y border-[#E3DDD0] py-10 sm:grid-cols-4 sm:gap-y-0">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="sm:border-l sm:border-[#E3DDD0] sm:pl-8 sm:first:border-l-0 sm:first:pl-0"
        >
          <dd className="font-display text-4xl leading-none font-medium tracking-tight text-[#10151D]">
            {stat.value}
          </dd>
          <dt className="mt-2 font-mono text-[10px] tracking-[0.14em] text-[#6B7280] uppercase">
            {stat.label}
          </dt>
        </div>
      ))}
    </dl>
  );
}
