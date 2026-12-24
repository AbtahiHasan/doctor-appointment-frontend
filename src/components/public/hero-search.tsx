"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { usePublicSpecializations } from "@/hooks/use-public";

const POPULAR = ["Cardiology", "Dermatology", "Pediatrics"];

export function HeroSearch({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const specializationsQuery = usePublicSpecializations();
  const [query, setQuery] = useState("");
  const [specializationId, setSpecializationId] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (specializationId) params.set("specialization", specializationId);
    const qs = params.toString();
    router.push(`/doctors${qs ? `?${qs}` : ""}`);
  }

  return (
    <form onSubmit={handleSubmit} className={compact ? "w-full" : "mt-8 max-w-xl"}>
      <div className="flex flex-col border border-[#10151d]/20 bg-white sm:flex-row sm:items-stretch">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-[#6B7280]" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Doctor, specialty, or concern"
            aria-label="Search doctors"
            className="h-12 rounded-none border-0 bg-transparent pl-11 text-[15px] shadow-none focus-visible:ring-0 sm:h-13"
          />
        </div>
        <span className="mx-4 h-px bg-[#E3DDD0] sm:mx-0 sm:h-auto sm:w-px sm:self-stretch" />
        <Select
          items={(specializationsQuery.data ?? []).map((specialization) => ({
            value: specialization.id,
            label: specialization.name,
          }))}
          value={specializationId}
          onValueChange={(value) => setSpecializationId(value ?? "")}
        >
          <SelectTrigger
            className="h-11 w-full rounded-none border-0 bg-transparent shadow-none sm:h-auto sm:w-44"
            aria-label="Specialty"
          >
            <SelectValue placeholder="All specialties">
              {(value) =>
                value
                  ? ((specializationsQuery.data ?? []).find(
                      (specialization) => specialization.id === value,
                    )?.name ?? "All specialties")
                  : undefined
              }
            </SelectValue>
          </SelectTrigger>
          <SelectContent align="start">
            {(specializationsQuery.data ?? []).map((specialization) => (
              <SelectItem key={specialization.id} value={specialization.id}>
                {specialization.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          type="submit"
          className="h-12 shrink-0 rounded-none px-7 sm:h-auto"
        >
          Search
        </Button>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6B7280]">
        <span className="font-mono text-[10px] tracking-[0.14em] uppercase">
          Popular
        </span>
        {POPULAR.map((name, index) => (
          <span key={name} className="inline-flex items-center gap-2">
            {index > 0 && <span className="text-[#C9C2B4]">/</span>}
            <Link
              href={`/doctors?q=${encodeURIComponent(name)}`}
              className="decoration-[#0F766E]/40 underline-offset-4 transition-colors hover:text-[#0F766E] hover:underline"
            >
              {name}
            </Link>
          </span>
        ))}
      </div>
    </form>
  );
}
