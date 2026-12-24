"use client";

import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import {
  PublicDoctorCard,
  PublicDoctorCardSkeleton,
  doctorBookHref,
} from "@/components/public/doctor-card";
import { Pagination } from "@/components/pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageMasthead } from "@/components/public/page-masthead";
import { useMe } from "@/hooks/use-auth";
import { usePublicDoctors, usePublicSpecializations } from "@/hooks/use-public";

const SORT_OPTIONS = [
  { value: "newest", label: "Recommended" },
  { value: "experience_desc", label: "Most experienced" },
  { value: "fee_asc", label: "Fee: low to high" },
  { value: "fee_desc", label: "Fee: high to low" },
  { value: "name_asc", label: "Name A–Z" },
];

export function DoctorsDirectory() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const me = useMe();

  const qParam = searchParams.get("q") ?? "";
  const specializationParam = searchParams.get("specialization") ?? "";
  const sortParam = searchParams.get("sort") ?? "newest";
  const pageParam = Number(searchParams.get("page") ?? "1") || 1;

  const [searchInput, setSearchInput] = useState(qParam);

  useEffect(() => {
    // Mirror URL state into the input so back/forward navigation stays in sync.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSearchInput(qParam);
  }, [qParam]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const value = searchInput.trim();
      if (value !== qParam) updateParams({ q: value || null, page: null });
    }, 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  function updateParams(patch: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(patch)) {
      if (value === null || value === "") params.delete(key);
      else params.set(key, value);
    }
    const qs = params.toString();
    router.replace(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
  }

  const specializationsQuery = usePublicSpecializations();
  const doctorsQuery = usePublicDoctors({
    q: qParam || undefined,
    specialization_id: specializationParam || undefined,
    sort: sortParam,
    page: pageParam,
    limit: 9,
  });

  const doctors = doctorsQuery.data?.items ?? [];
  const meta = doctorsQuery.data?.meta;
  const activeSpecialization = useMemo(
    () =>
      (specializationsQuery.data ?? []).find(
        (item) => item.id === specializationParam,
      ),
    [specializationsQuery.data, specializationParam],
  );

  const isPatient = me.data?.role === "PATIENT";
  const hasFilters = Boolean(qParam || specializationParam || sortParam !== "newest");

  return (
    <div>
      <PageMasthead
        eyebrow="The directory"
        title={
          activeSpecialization
            ? `${activeSpecialization.name} doctors`
            : "Find the right specialist"
        }
        description={
          meta
            ? `${meta.total} verified doctor${meta.total === 1 ? "" : "s"} available. Compare experience, fees, and the next open day.`
            : "Compare verified specialists and book the time that works for you."
        }
        aside={
          <p className="font-mono text-[10px] tracking-[0.16em] text-[#8A8172] uppercase">
            {meta
              ? `${meta.total} ${meta.total === 1 ? "doctor" : "doctors"}`
              : "Loading directory"}
          </p>
        }
      />

      <div className="page-container py-10 sm:py-12">
        <div className="border border-[#E3DDD0] bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#8A8172]" />
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search by doctor name or specialty"
              aria-label="Search doctors"
              className="h-10 rounded-none border-[#E3DDD0] bg-white pl-9 focus-visible:border-[#10151D] focus-visible:ring-0"
            />
            {searchInput && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchInput("")}
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded-none p-1 text-[#8A8172] hover:bg-[#FAF8F2] hover:text-[#10151D]"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="size-4 shrink-0 text-[#8A8172]" />
              <Select
                items={[
                  { value: "all", label: "All specialties" },
                  ...(specializationsQuery.data ?? []).map((specialization) => ({
                    value: specialization.id,
                    label: `${specialization.name} (${specialization.doctor_count})`,
                  })),
                ]}
                value={specializationParam || "all"}
                onValueChange={(value) =>
                  updateParams({
                    specialization: value === "all" ? null : value,
                    page: null,
                  })
                }
              >
                <SelectTrigger className="h-10 w-full rounded-none border-[#E3DDD0] bg-white sm:w-48">
                  <SelectValue placeholder="All specialties">
                    {(value) => {
                      if (!value || value === "all") return "All specialties";
                      return (
                        (specializationsQuery.data ?? []).find(
                          (specialization) => specialization.id === value,
                        )?.name ?? "All specialties"
                      );
                    }}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All specialties</SelectItem>
                  {(specializationsQuery.data ?? []).map((specialization) => (
                    <SelectItem key={specialization.id} value={specialization.id}>
                      {specialization.name} ({specialization.doctor_count})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Select
              items={SORT_OPTIONS}
              value={sortParam}
              onValueChange={(value) =>
                updateParams({ sort: value === "newest" ? null : value, page: null })
              }
            >
              <SelectTrigger className="h-10 w-full rounded-none border-[#E3DDD0] bg-white sm:w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {hasFilters && (
          <div className="mt-3 flex items-center justify-between gap-3 border-t border-[#E3DDD0] pt-3 text-sm">
            <span className="text-[#5B6472]">
              Filters applied
              {qParam ? ` · “${qParam}”` : ""}
              {activeSpecialization ? ` · ${activeSpecialization.name}` : ""}
            </span>
            <Button
              variant="ghost"
              size="sm"
              className="rounded-none text-[#0F766E] hover:bg-[#FAF8F2]"
              onClick={() => {
                setSearchInput("");
                router.replace(pathname, { scroll: false });
              }}
            >
              Clear all
            </Button>
          </div>
        )}
        </div>

      <div className="mt-8">
        {doctorsQuery.isPending ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <PublicDoctorCardSkeleton key={index} />
            ))}
          </div>
        ) : doctorsQuery.isError ? (
          <div className="border border-[#DC2626]/25 bg-[#DC2626]/5 px-5 py-8 text-center">
            <p className="font-medium text-[#9A3412]">
              Could not load doctors
            </p>
            <p className="mt-1 text-sm text-[#8A5A44]">
              Please check your connection and try again.
            </p>
            <Button
              variant="outline"
              className="mt-4 rounded-none border-[#10151d]/20"
              onClick={() => doctorsQuery.refetch()}
            >
              Try again
            </Button>
          </div>
        ) : doctors.length === 0 ? (
          <div className="border border-[#E3DDD0] bg-white px-6 py-14 text-center">
            <span className="mx-auto flex size-12 items-center justify-center bg-[#FAF8F2] text-[#8A8172]">
              <Search className="size-5" />
            </span>
            <h2 className="font-display mt-4 text-xl font-medium text-[#10151D]">
              No doctors found
            </h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-[#5B6472]">
              Try a different name or specialty. New doctors are added regularly.
            </p>
            <Button
              variant="outline"
              className="mt-4 rounded-none border-[#10151d]/20"
              onClick={() => {
                setSearchInput("");
                router.replace(pathname, { scroll: false });
              }}
            >
              Clear filters
            </Button>
          </div>
        ) : (
          <>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {doctors.map((doctor) => (
                <PublicDoctorCard
                  key={doctor.id}
                  doctor={doctor}
                  bookHref={
                    isPatient
                      ? `/dashboard/book?doctor=${doctor.id}`
                      : doctorBookHref(doctor.id)
                  }
                />
              ))}
            </div>
            {meta && meta.totalPages > 1 && (
              <div className="mt-12 flex justify-center">
                <Pagination
                  page={meta.page}
                  totalPages={meta.totalPages}
                  onPageChange={(page) => {
                    updateParams({ page: page === 1 ? null : String(page) });
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                />
              </div>
            )}
          </>
        )}
        </div>
      </div>
    </div>
  );
}
