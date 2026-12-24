"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Users } from "lucide-react";
import {
  AdminTBody,
  AdminTD,
  AdminTH,
  AdminTHead,
  AdminTR,
  AdminTable,
  ResetFilters,
  SearchField,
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
import { ActivePill } from "@/components/admin/status-pill";
import { useAdminPatients } from "@/hooks/use-admin";
import { formatDateShort } from "@/lib/format";

export default function AdminPatientsPage() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  useEffect(() => {
    const timeout = setTimeout(() => setSearch(searchInput.trim()), 300);
    return () => clearTimeout(timeout);
  }, [searchInput]);

  const patientsQuery = useAdminPatients({
    q: search || undefined,
    page,
    limit,
  });

  const patients = patientsQuery.data?.items ?? [];
  const meta = patientsQuery.data?.meta;

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Patient directory"
        title="Patients"
        description="Everyone who books care through the platform, with their visit history at a glance."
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
              placeholder="Search name, email or phone"
            />
          </ToolbarGroup>
          <ToolbarGroup>
            <ResetFilters
              visible={search.length > 0}
              onClick={() => {
                setSearchInput("");
                setSearch("");
                setPage(1);
              }}
            />
          </ToolbarGroup>
        </TableToolbar>

        <AdminTable>
          <AdminTHead>
            <AdminTR className="border-0 hover:bg-transparent">
              <AdminTH>Patient</AdminTH>
              <AdminTH className="hidden md:table-cell">Date of birth</AdminTH>
              <AdminTH className="hidden lg:table-cell">Address</AdminTH>
              <AdminTH>Status</AdminTH>
              <AdminTH className="text-right">Appointments</AdminTH>
            </AdminTR>
          </AdminTHead>
          {patientsQuery.isPending ? (
            <TableSkeleton columns={5} />
          ) : patientsQuery.isError ? (
            <TableError colSpan={5} onRetry={() => patientsQuery.refetch()} />
          ) : patients.length === 0 ? (
            <TableEmpty
              colSpan={5}
              icon={<Users className="size-5" />}
              title="No patients found"
              description="Nobody matches this search yet. Try a name, email, or phone number."
            />
          ) : (
            <AdminTBody>
              {patients.map((patient) => (
                <AdminTR key={patient.id}>
                  <AdminTD>
                    <IdentityCell
                      name={patient.user.name}
                      email={patient.user.email}
                      src={patient.user.avatar_url}
                      meta={patient.user.phone}
                    />
                  </AdminTD>
                  <AdminTD className="hidden text-muted-foreground md:table-cell">
                    {patient.date_of_birth
                      ? formatDateShort(patient.date_of_birth.slice(0, 10))
                      : "—"}
                  </AdminTD>
                  <AdminTD className="hidden max-w-xs truncate text-muted-foreground lg:table-cell">
                    {patient.address || "—"}
                  </AdminTD>
                  <AdminTD>
                    <ActivePill active={patient.user.is_active} />
                  </AdminTD>
                  <AdminTD className="text-right">
                    {patient._count.appointments > 0 ? (
                      <Link
                        href={`/admin/appointments?q=${encodeURIComponent(
                          patient.user.email,
                        )}`}
                        className="inline-flex min-w-7 items-center justify-center rounded-full bg-muted px-2 py-0.5 text-[12px] font-medium tabular-nums text-foreground transition-colors hover:bg-muted-foreground/15"
                        title="View this patient's appointments"
                      >
                        {patient._count.appointments}
                      </Link>
                    ) : (
                      <span className="text-[12px] tabular-nums text-muted-foreground">
                        0
                      </span>
                    )}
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
            itemLabel="patient"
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
