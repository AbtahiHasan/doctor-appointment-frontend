"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import {
  PublicDoctorCard,
  PublicDoctorCardSkeleton,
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
import { usePublicDoctors, usePublicSpecializations } from "@/hooks/use-public";
import { cn } from "@/lib/utils";

const SORT_OPTIONS = [
  { value: "newest", label: "Recommended" },
  { value: "experience_desc", label: "Most experienced" },
  { value: "fee_asc", label: "Fee: low to high" },
  { value: "fee_desc", label: "Fee: high to low" },
  { value: "name_asc", label: "Name A–Z" },
];

export default function FindDoctorPage() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [specialization, setSpecialization] = useState("all");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const specializationsQuery = usePublicSpecializations();
  const doctorsQuery = usePublicDoctors({
    q: search || undefined,
    specialization_id: specialization === "all" ? undefined : specialization,
    sort,
    page,
    limit: 9,
  });

  const doctors = doctorsQuery.data?.items ?? [];
  const meta = doctorsQuery.data?.meta;
  const specializations = useMemo(
    () => specializationsQuery.data ?? [],
    [specializationsQuery.data],
  );
  const activeSpecialization = useMemo(
    () => specializations.find((item) => item.id === specialization),
    [specializations, specialization],
  );

  const hasFilters = Boolean(search || specialization !== "all");

  function resetFilters() {
    setSearchInput("");
    setSearch("");
    setSpecialization("all");
    setSort("newest");
    setPage(1);
  }

  return (
    <div className="space-y-6">
      <div className="max-w-2xl space-y-1">
        <p className="text-sm font-medium text-primary">Directory</p>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {activeSpecialization
            ? `${activeSpecialization.name} doctors`
            : "Find your doctor"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {meta
            ? `${meta.total} verified specialist${meta.total === 1 ? "" : "s"} available. Tap book to choose a time.`
            : "Compare verified specialists and book the time that works for you."}
        </p>
      </div>

      <div className="rounded-2xl bg-card p-4 ring-1 ring-foreground/8">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search by doctor name or specialty"
              aria-label="Search doctors"
              className="h-10 pl-9"
            />
            {searchInput && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchInput("")}
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="size-4 shrink-0 text-muted-foreground" />
              <Select
                items={[
                  { value: "all", label: "All specialties" },
                  ...specializations.map((item) => ({
                    value: item.id,
                    label: `${item.name} (${item.doctor_count})`,
                  })),
                ]}
                value={specialization}
                onValueChange={(value) => {
                  if (!value) return;
                  setSpecialization(value);
                  setPage(1);
                }}
              >
                <SelectTrigger className="h-10 w-full sm:w-48">
                  <SelectValue placeholder="All specialties">
                    {(value) => {
                      if (!value || value === "all") return "All specialties";
                      return (
                        specializations.find((item) => item.id === value)?.name ??
                        "All specialties"
                      );
                    }}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All specialties</SelectItem>
                  {specializations.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.name} ({item.doctor_count})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Select
              items={SORT_OPTIONS}
              value={sort}
              onValueChange={(value) => {
                if (!value) return;
                setSort(value);
                setPage(1);
              }}
            >
              <SelectTrigger className="h-10 w-full sm:w-48">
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

        {specializations.length > 0 && (
          <div className="mt-3 flex gap-1.5 overflow-x-auto border-t border-border pt-3 pb-1">
            <button
              type="button"
              onClick={() => {
                setSpecialization("all");
                setPage(1);
              }}
              className={cn(
                "shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                specialization === "all"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:text-foreground",
              )}
            >
              All
            </button>
            {specializations.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSpecialization(item.id);
                  setPage(1);
                }}
                className={cn(
                  "shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                  specialization === item.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:text-foreground",
                )}
              >
                {item.name}
              </button>
            ))}
          </div>
        )}

        {hasFilters && (
          <div className="mt-3 flex items-center justify-between gap-3 border-t border-border pt-3 text-sm">
            <span className="text-muted-foreground">
              Filters applied
              {search ? ` · “${search}”` : ""}
              {activeSpecialization ? ` · ${activeSpecialization.name}` : ""}
            </span>
            <Button variant="ghost" size="sm" onClick={resetFilters}>
              Clear all
            </Button>
          </div>
        )}
      </div>

      {doctorsQuery.isPending ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <PublicDoctorCardSkeleton key={index} />
          ))}
        </div>
      ) : doctorsQuery.isError ? (
        <div className="rounded-2xl bg-destructive/10 px-5 py-8 text-center">
          <p className="font-medium text-destructive">Could not load doctors</p>
          <p className="mt-1 text-sm text-destructive/80">
            Please check your connection and try again.
          </p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => doctorsQuery.refetch()}
          >
            Try again
          </Button>
        </div>
      ) : doctors.length === 0 ? (
        <div className="rounded-2xl bg-card px-6 py-14 text-center ring-1 ring-foreground/8">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Search className="size-6" />
          </span>
          <h2 className="mt-4 font-semibold">No doctors found</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
            Try a different name or specialty. New doctors are added regularly.
          </p>
          <Button variant="outline" className="mt-4" onClick={resetFilters}>
            Clear filters
          </Button>
        </div>
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {doctors.map((doctor) => (
              <PublicDoctorCard
                key={doctor.id}
                doctor={doctor}
                bookHref={`/dashboard/book?doctor=${doctor.id}`}
              />
            ))}
          </div>
          {meta && meta.totalPages > 1 && (
            <div className="flex justify-center">
              <Pagination
                page={meta.page}
                totalPages={meta.totalPages}
                onPageChange={setPage}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}
