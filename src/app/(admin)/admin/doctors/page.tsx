"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { BadgeCheck, BadgeX, Eye, SearchX } from "lucide-react";
import { CreateDoctorDialog } from "@/components/admin/create-doctor-dialog";
import {
  AdminTBody,
  AdminTD,
  AdminTH,
  AdminTHead,
  AdminTR,
  AdminTable,
  FilterSelect,
  ResetFilters,
  SearchField,
  SegmentedFilter,
  TableCard,
  TableEmpty,
  TableError,
  TableFooter,
  TableSkeleton,
  TableToolbar,
  ToolbarGroup,
} from "@/components/admin/data-table";
import { IdentityCell } from "@/components/admin/identity-cell";
import { AdminPageHeader } from "@/components/admin/page-header";
import { StatusPill } from "@/components/admin/status-pill";
import { Button, buttonVariants } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import {
  useAdminDoctors,
  useAdminSpecializations,
  useAdminStats,
  useUpdateDoctorApproval,
} from "@/hooks/use-admin";
import { ApiError } from "@/lib/api";
import { formatFee } from "@/lib/format";
import { cn } from "@/lib/utils";

type ApprovalFilter = "all" | "pending" | "approved";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "name_asc", label: "Name A–Z" },
  { value: "fee_desc", label: "Highest fee" },
];

function AdminDoctorsContent() {
  const searchParams = useSearchParams();
  const initialApproval: ApprovalFilter =
    searchParams.get("approval") === "pending" ? "pending" : "all";
  const toast = useToast();

  const [approval, setApproval] = useState<ApprovalFilter>(initialApproval);
  const [specializationId, setSpecializationId] = useState("ALL");
  const [sort, setSort] = useState("newest");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  useEffect(() => {
    const timeout = setTimeout(() => setSearch(searchInput.trim()), 300);
    return () => clearTimeout(timeout);
  }, [searchInput]);

  const statsQuery = useAdminStats();
  const specializationsQuery = useAdminSpecializations();
  const doctorsQuery = useAdminDoctors({
    q: search || undefined,
    is_approved: approval === "all" ? undefined : approval === "approved",
    specialization_id:
      specializationId === "ALL" ? undefined : specializationId,
    sort,
    page,
    limit,
  });
  const approveMutation = useUpdateDoctorApproval();

  const doctors = doctorsQuery.data?.items ?? [];
  const meta = doctorsQuery.data?.meta;
  const stats = statsQuery.data?.doctors;
  const filtersActive =
    approval !== "all" ||
    specializationId !== "ALL" ||
    sort !== "newest" ||
    search.length > 0;

  const resetFilters = () => {
    setApproval("all");
    setSpecializationId("ALL");
    setSort("newest");
    setSearchInput("");
    setSearch("");
    setPage(1);
  };

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Provider network"
        title="Doctors"
        description="Review new practitioners, keep credentials current, and manage the public directory."
        actions={
          <CreateDoctorDialog
            specializations={specializationsQuery.data ?? []}
          />
        }
      />

      <TableCard>
        <TableToolbar>
          <ToolbarGroup>
            <SearchField
              value={searchInput}
              onChange={(value) => {
                setSearchInput(value);
                setPage(1);
              }}
              placeholder="Search name, email or license"
            />
            <SegmentedFilter
              value={approval}
              onChange={(value) => {
                setApproval(value);
                setPage(1);
              }}
              options={[
                { value: "all", label: "All", count: stats?.total },
                { value: "pending", label: "Pending", count: stats?.pending },
                {
                  value: "approved",
                  label: "Approved",
                  count:
                    stats === undefined
                      ? undefined
                      : stats.total - stats.pending,
                },
              ]}
            />
          </ToolbarGroup>
          <ToolbarGroup>
            <FilterSelect
              value={specializationId}
              onChange={(value) => {
                setSpecializationId(value);
                setPage(1);
              }}
              items={[
                { value: "ALL", label: "All specializations" },
                ...(specializationsQuery.data ?? []).map((item) => ({
                  value: item.id,
                  label: item.name,
                })),
              ]}
            />
            <FilterSelect
              value={sort}
              onChange={(value) => {
                setSort(value);
                setPage(1);
              }}
              items={SORT_OPTIONS}
            />
            <ResetFilters visible={filtersActive} onClick={resetFilters} />
          </ToolbarGroup>
        </TableToolbar>

        <AdminTable>
          <AdminTHead>
            <AdminTR className="border-0 hover:bg-transparent">
              <AdminTH>Doctor</AdminTH>
              <AdminTH>Specialization</AdminTH>
              <AdminTH className="hidden md:table-cell">License</AdminTH>
              <AdminTH className="text-right">Fee</AdminTH>
              <AdminTH>Status</AdminTH>
              <AdminTH className="text-right">Actions</AdminTH>
            </AdminTR>
          </AdminTHead>
          {doctorsQuery.isPending ? (
            <TableSkeleton columns={6} />
          ) : doctorsQuery.isError ? (
            <TableError colSpan={6} onRetry={() => doctorsQuery.refetch()} />
          ) : doctors.length === 0 ? (
            <TableEmpty
              colSpan={6}
              icon={<SearchX className="size-5" />}
              title="No doctors match these filters"
              description="Try a different search term or reset the filters to see the full network."
            />
          ) : (
            <AdminTBody>
              {doctors.map((doctor) => (
                <AdminTR key={doctor.id}>
                  <AdminTD>
                    <Link
                      href={`/admin/doctors/${doctor.id}`}
                      className="block focus-visible:outline-none"
                    >
                      <IdentityCell
                        name={doctor.user.name}
                        email={doctor.user.email}
                        src={doctor.user.avatar_url}
                      />
                    </Link>
                  </AdminTD>
                  <AdminTD>
                    <span className="inline-flex rounded-md bg-muted px-2 py-0.5 text-[12px] font-medium text-foreground/80">
                      {doctor.specialization.name}
                    </span>
                  </AdminTD>
                  <AdminTD className="hidden font-mono text-[12px] text-muted-foreground md:table-cell">
                    {doctor.medical_license_number}
                  </AdminTD>
                  <AdminTD className="text-right font-medium tabular-nums">
                    {formatFee(doctor.consultation_fee)}
                  </AdminTD>
                  <AdminTD>
                    <StatusPill
                      tone={doctor.is_approved ? "emerald" : "amber"}
                    >
                      {doctor.is_approved ? "Approved" : "Pending"}
                    </StatusPill>
                  </AdminTD>
                  <AdminTD>
                    <div className="flex items-center justify-end gap-1.5">
                      <Link
                        href={`/admin/doctors/${doctor.id}`}
                        aria-label={`View ${doctor.user.name}'s profile`}
                        title="View profile"
                        className={cn(
                          buttonVariants({ variant: "ghost", size: "icon-sm" }),
                          "text-muted-foreground hover:text-foreground",
                        )}
                      >
                        <Eye className="size-3.5" />
                      </Link>
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label={
                          doctor.is_approved
                            ? `Revoke approval for ${doctor.user.name}`
                            : `Approve ${doctor.user.name}`
                        }
                        title={
                          doctor.is_approved
                            ? "Revoke approval"
                            : "Approve doctor"
                        }
                        disabled={approveMutation.isPending}
                        onClick={() =>
                          approveMutation.mutate(
                            {
                              id: doctor.id,
                              is_approved: !doctor.is_approved,
                            },
                            {
                              onSuccess: () =>
                                toast.success(
                                  doctor.is_approved
                                    ? "Approval revoked"
                                    : "Doctor approved",
                                  doctor.user.name,
                                ),
                              onError: (error) =>
                                toast.error(
                                  "Could not update the doctor",
                                  error instanceof ApiError
                                    ? error.message
                                    : undefined,
                                ),
                            },
                          )
                        }
                        className={
                          doctor.is_approved
                            ? "text-muted-foreground hover:text-destructive"
                            : "text-emerald-600 hover:text-emerald-700"
                        }
                      >
                        {doctor.is_approved ? (
                          <BadgeX className="size-3.5" />
                        ) : (
                          <BadgeCheck className="size-3.5" />
                        )}
                      </Button>
                    </div>
                  </AdminTD>
                </AdminTR>
              ))}
            </AdminTBody>
          )}
        </AdminTable>

        {meta && meta.total > 0 && (
          <TableFooter
            page={meta.page}
            limit={meta.limit}
            total={meta.total}
            totalPages={meta.totalPages}
            itemLabel="doctor"
            onPageChange={setPage}
            onLimitChange={(next) => {
              setLimit(next);
              setPage(1);
            }}
          />
        )}
      </TableCard>
    </div>
  );
}

export default function AdminDoctorsPage() {
  return (
    <Suspense
      fallback={<p className="text-sm text-muted-foreground">Loading doctors…</p>}
    >
      <AdminDoctorsContent />
    </Suspense>
  );
}
