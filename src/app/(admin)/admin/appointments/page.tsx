"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { CalendarX2, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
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
import { AppointmentStatusPill, PaymentStatusPill } from "@/components/admin/status-pill";
import { useAdminAppointments, useDeleteAdminAppointment } from "@/hooks/use-admin";
import { ApiError, type AppointmentStatus } from "@/lib/api";
import {
  formatDate,
  formatFee,
  formatRelativeTime,
  formatTime,
} from "@/lib/format";

const STATUS_OPTIONS = [
  { value: "ALL", label: "All statuses" },
  { value: "PENDING", label: "Pending" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "COMPLETED", label: "Completed" },
  { value: "REJECTED", label: "Rejected" },
  { value: "CANCELLED", label: "Cancelled" },
];

const SORT_OPTIONS = [
  { value: "date_desc", label: "Visit date · newest" },
  { value: "date_asc", label: "Visit date · oldest" },
  { value: "created_desc", label: "Recently booked" },
];

function AdminAppointmentsContent() {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get("q") ?? "";
  const toast = useToast();
  const deleteMutation = useDeleteAdminAppointment();

  const [status, setStatus] = useState("ALL");
  const [sort, setSort] = useState("date_desc");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [searchInput, setSearchInput] = useState(initialSearch);
  const [search, setSearch] = useState(initialSearch);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  useEffect(() => {
    const timeout = setTimeout(() => setSearch(searchInput.trim()), 300);
    return () => clearTimeout(timeout);
  }, [searchInput]);

  const appointmentsQuery = useAdminAppointments({
    status: status === "ALL" ? undefined : (status as AppointmentStatus),
    sort,
    from: from || undefined,
    to: to || undefined,
    q: search || undefined,
    page,
    limit,
  });

  const appointments = appointmentsQuery.data?.items ?? [];
  const meta = appointmentsQuery.data?.meta;
  const filtersActive =
    status !== "ALL" ||
    sort !== "date_desc" ||
    Boolean(from) ||
    Boolean(to) ||
    search.length > 0;

  const resetFilters = () => {
    setStatus("ALL");
    setSort("date_desc");
    setFrom("");
    setTo("");
    setSearchInput("");
    setSearch("");
    setPage(1);
  };

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Operations"
        title="Appointments"
        description="Every booking across the platform, from first request to completed visit."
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
              placeholder="Search patient or doctor"
            />
            <FilterSelect
              value={status}
              onChange={(value) => {
                setStatus(value);
                setPage(1);
              }}
              items={STATUS_OPTIONS}
              className="sm:min-w-36"
            />
          </ToolbarGroup>
          <ToolbarGroup>
            <div className="flex h-9 items-center rounded-lg border border-input bg-transparent px-1">
              <input
                type="date"
                aria-label="From date"
                value={from}
                max={to || undefined}
                onChange={(event) => {
                  setFrom(event.target.value);
                  setPage(1);
                }}
                className="h-7 w-[118px] rounded-md bg-transparent px-1.5 text-[12px] text-foreground outline-none focus-visible:bg-muted"
              />
              <span className="px-0.5 text-[11px] text-muted-foreground">→</span>
              <input
                type="date"
                aria-label="To date"
                value={to}
                min={from || undefined}
                onChange={(event) => {
                  setTo(event.target.value);
                  setPage(1);
                }}
                className="h-7 w-[118px] rounded-md bg-transparent px-1.5 text-[12px] text-foreground outline-none focus-visible:bg-muted"
              />
            </div>
            <FilterSelect
              value={sort}
              onChange={(value) => {
                setSort(value);
                setPage(1);
              }}
              items={SORT_OPTIONS}
              className="sm:min-w-44"
            />
            <ResetFilters visible={filtersActive} onClick={resetFilters} />
          </ToolbarGroup>
        </TableToolbar>

        <AdminTable>
          <AdminTHead>
            <AdminTR className="border-0 hover:bg-transparent">
              <AdminTH>Patient</AdminTH>
              <AdminTH>Doctor</AdminTH>
              <AdminTH>Visit</AdminTH>
              <AdminTH className="hidden lg:table-cell">Booked</AdminTH>
              <AdminTH className="text-right">Fee</AdminTH>
              <AdminTH>Status</AdminTH>
              <AdminTH className="text-right">Actions</AdminTH>
            </AdminTR>
          </AdminTHead>
          {appointmentsQuery.isPending ? (
            <TableSkeleton columns={7} />
          ) : appointmentsQuery.isError ? (
            <TableError
              colSpan={7}
              onRetry={() => appointmentsQuery.refetch()}
            />
          ) : appointments.length === 0 ? (
            <TableEmpty
              colSpan={7}
              icon={<CalendarX2 className="size-5" />}
              title="No appointments here"
              description="No booking matches this filter. Widen the date range or reset the filters."
            />
          ) : (
            <AdminTBody>
              {appointments.map((appointment) => (
                <AdminTR key={appointment.id}>
                  <AdminTD>
                    <IdentityCell
                      name={appointment.patient?.user.name ?? "Patient"}
                      email={appointment.patient?.user.email}
                      src={appointment.patient?.user.avatar_url}
                    />
                  </AdminTD>
                  <AdminTD>
                    <IdentityCell
                      name={appointment.slot.doctor_profile.user.name}
                      src={appointment.slot.doctor_profile.user.avatar_url}
                      meta={
                        appointment.slot.doctor_profile.specialization.name
                      }
                    />
                  </AdminTD>
                  <AdminTD>
                    <p className="font-medium">{formatDate(appointment.slot.slot_date)}</p>
                    <p className="text-[12px] text-muted-foreground tabular-nums">
                      {formatTime(appointment.slot.start_time)} –{" "}
                      {formatTime(appointment.slot.end_time)}
                    </p>
                  </AdminTD>
                  <AdminTD className="hidden text-[12px] text-muted-foreground lg:table-cell">
                    {formatRelativeTime(appointment.created_at)}
                  </AdminTD>
                  <AdminTD className="text-right font-medium tabular-nums">
                    {formatFee(appointment.consultation_fee)}
                  </AdminTD>
                  <AdminTD>
                    <AppointmentStatusPill status={appointment.status} />
                    {appointment.payments?.[0] && (
                      <div className="mt-1">
                        <PaymentStatusPill
                          status={appointment.payments[0].status}
                        />
                      </div>
                    )}
                  </AdminTD>
                  <AdminTD>
                    <div className="flex justify-end">
                      {(appointment.payments?.length ?? 0) === 0 ? (
                        <AlertDialog>
                          <AlertDialogTrigger
                            render={
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                aria-label="Delete appointment"
                                title="Delete appointment"
                                className="text-muted-foreground hover:text-destructive"
                              />
                            }
                          >
                            <Trash2 className="size-3.5" />
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>
                                Delete this appointment?
                              </AlertDialogTitle>
                              <AlertDialogDescription>
                                This permanently removes the booking and
                                releases the slot. Appointments with payment
                                records must be cancelled instead.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                variant="destructive"
                                onClick={() =>
                                  deleteMutation.mutate(appointment.id, {
                                    onSuccess: () =>
                                      toast.success("Appointment deleted"),
                                    onError: (error) =>
                                      toast.error(
                                        "Could not delete the appointment",
                                        error instanceof ApiError
                                          ? error.message
                                          : undefined,
                                      ),
                                  })
                                }
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      ) : (
                        <span className="text-[11px] text-muted-foreground">
                          Kept for payment history
                        </span>
                      )}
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
            itemLabel="appointment"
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

export default function AdminAppointmentsPage() {
  return (
    <Suspense
      fallback={
        <p className="text-sm text-muted-foreground">Loading appointments…</p>
      }
    >
      <AdminAppointmentsContent />
    </Suspense>
  );
}
