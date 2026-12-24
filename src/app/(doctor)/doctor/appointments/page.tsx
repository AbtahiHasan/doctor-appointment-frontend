"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { AppointmentStatusBadge } from "@/components/appointment-status-badge";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/pagination";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  useCompleteAppointment,
  useConfirmAppointment,
  useDoctorAppointments,
  useDoctorCancelAppointment,
  useRejectAppointment,
} from "@/hooks/use-doctor";
import { ApiError, type AppointmentStatus } from "@/lib/api";
import { formatDate, formatFee, formatTime } from "@/lib/format";
import {
  cancelAppointmentSchema,
  rejectAppointmentSchema,
  type CancelAppointmentInput,
  type RejectAppointmentInput,
} from "@/lib/schemas/doctor";

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: "ALL", label: "All statuses" },
  { value: "PENDING", label: "Pending" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "COMPLETED", label: "Completed" },
  { value: "REJECTED", label: "Rejected" },
  { value: "CANCELLED", label: "Cancelled" },
];

function RejectForm({
  appointmentId,
  onDone,
}: {
  appointmentId: string;
  onDone: () => void;
}) {
  const rejectMutation = useRejectAppointment();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RejectAppointmentInput>({
    resolver: zodResolver(rejectAppointmentSchema),
  });

  const onSubmit = (data: RejectAppointmentInput) => {
    rejectMutation.mutate(
      { id: appointmentId, reason: data.rejection_reason },
      { onSuccess: onDone },
    );
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="mt-3 space-y-2 border-t border-border pt-3"
    >
      <Textarea
        placeholder="Reason for rejection (required)"
        rows={2}
        {...register("rejection_reason")}
      />
      {errors.rejection_reason && (
        <p className="text-sm text-destructive">
          {errors.rejection_reason.message}
        </p>
      )}
      {rejectMutation.isError && (
        <p className="text-sm text-destructive">
          {rejectMutation.error instanceof ApiError
            ? rejectMutation.error.message
            : "Could not reject this appointment."}
        </p>
      )}
      <div className="flex gap-2">
        <Button
          type="submit"
          variant="destructive"
          size="sm"
          disabled={rejectMutation.isPending}
        >
          {rejectMutation.isPending ? "Rejecting…" : "Confirm rejection"}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={onDone}>
          Back
        </Button>
      </div>
    </form>
  );
}

function CancelForm({
  appointmentId,
  onDone,
}: {
  appointmentId: string;
  onDone: () => void;
}) {
  const cancelMutation = useDoctorCancelAppointment();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CancelAppointmentInput>({
    resolver: zodResolver(cancelAppointmentSchema),
  });

  const onSubmit = (data: CancelAppointmentInput) => {
    cancelMutation.mutate(
      { id: appointmentId, reason: data.cancellation_reason },
      { onSuccess: onDone },
    );
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="mt-3 space-y-2 border-t border-border pt-3"
    >
      <Textarea
        placeholder="Reason for cancelling (optional) — the patient is refunded if they paid"
        rows={2}
        {...register("cancellation_reason")}
      />
      {errors.cancellation_reason && (
        <p className="text-sm text-destructive">
          {errors.cancellation_reason.message}
        </p>
      )}
      {cancelMutation.isError && (
        <p className="text-sm text-destructive">
          {cancelMutation.error instanceof ApiError
            ? cancelMutation.error.message
            : "Could not cancel this appointment."}
        </p>
      )}
      <div className="flex gap-2">
        <Button
          type="submit"
          variant="destructive"
          size="sm"
          disabled={cancelMutation.isPending}
        >
          {cancelMutation.isPending ? "Cancelling…" : "Cancel appointment"}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={onDone}>
          Back
        </Button>
      </div>
    </form>
  );
}

export default function DoctorAppointmentsPage() {
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("date_asc");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const t = setTimeout(() => setSearch(searchInput.trim()), 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  const appointmentsQuery = useDoctorAppointments({
    status:
      statusFilter === "ALL"
        ? undefined
        : (statusFilter as AppointmentStatus),
    q: search || undefined,
    sort,
    page,
    limit: 10,
  });
  const confirmMutation = useConfirmAppointment();
  const completeMutation = useCompleteAppointment();

  const appointments = appointmentsQuery.data?.items ?? [];
  const meta = appointmentsQuery.data?.meta;
  const actionError = confirmMutation.error ?? completeMutation.error;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Appointments
          </h1>
          <p className="text-sm text-muted-foreground">
            Confirm, reject, complete, or cancel incoming bookings.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Input
            placeholder="Search by patient"
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value);
              setPage(1);
            }}
            className="w-48"
          />
          <Select
            items={[
              { value: "date_asc", label: "Oldest first" },
              { value: "date_desc", label: "Newest first" },
            ]}
            value={sort}
            onValueChange={(v) => {
              if (v) {
                setSort(v);
                setPage(1);
              }
            }}
          >
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="date_asc">Oldest first</SelectItem>
              <SelectItem value="date_desc">Newest first</SelectItem>
            </SelectContent>
          </Select>
          <Select
            items={STATUS_OPTIONS}
            value={statusFilter}
            onValueChange={(v) => {
              if (v) {
                setStatusFilter(v);
                setPage(1);
              }
            }}
          >
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {actionError && (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {actionError instanceof ApiError
            ? actionError.message
            : "Could not update the appointment."}
        </p>
      )}

      {appointmentsQuery.isPending ? (
        <p className="text-sm text-muted-foreground">Loading appointments…</p>
      ) : appointmentsQuery.isError ? (
        <p className="text-sm text-destructive">
          Could not load appointments. Please refresh the page.
        </p>
      ) : appointments.length === 0 ? (
        <Card>
          <CardContent className="py-8">
            <p className="text-sm text-muted-foreground">
              No appointments found for this filter.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {appointments.map((a) => (
            <Card key={a.id}>
              <CardContent className="py-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1">
                    <p className="font-medium">
                      {a.patient?.user.name ?? "Patient"}
                      <span className="ml-2 text-sm font-normal text-muted-foreground">
                        {a.patient?.user.email}
                      </span>
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(a.slot.slot_date)},{" "}
                      {formatTime(a.slot.start_time)} –{" "}
                      {formatTime(a.slot.end_time)} ·{" "}
                      {formatFee(a.consultation_fee)}
                    </p>
                    {a.reason && (
                      <p className="text-sm text-muted-foreground">
                        Reason: {a.reason}
                      </p>
                    )}
                    {a.status === "REJECTED" && a.rejection_reason && (
                      <p className="text-sm text-destructive">
                        Rejected: {a.rejection_reason}
                      </p>
                    )}
                    {a.status === "CANCELLED" && a.cancellation_reason && (
                      <p className="text-sm text-muted-foreground">
                        Cancelled: {a.cancellation_reason}
                      </p>
                    )}
                    {a.status === "PENDING" && (
                      <p className="text-sm text-muted-foreground">
                        {a.payments?.some((p) => p.status === "PAID")
                          ? "Payment received — confirm or reject this booking."
                          : "Awaiting payment from the patient."}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <AppointmentStatusBadge status={a.status} />
                    {a.status === "PENDING" && (
                      <>
                        {a.payments?.some((p) => p.status === "PAID") && (
                          <Button
                            size="sm"
                            disabled={confirmMutation.isPending}
                            onClick={() =>
                              confirmMutation.mutate({ id: a.id })
                            }
                          >
                            Confirm
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            setRejectingId(rejectingId === a.id ? null : a.id)
                          }
                        >
                          Reject
                        </Button>
                      </>
                    )}
                    {a.status === "CONFIRMED" && (
                      <>
                        <Button
                          size="sm"
                          disabled={completeMutation.isPending}
                          onClick={() => completeMutation.mutate({ id: a.id })}
                        >
                          Mark completed
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() =>
                            setCancellingId(cancellingId === a.id ? null : a.id)
                          }
                        >
                          Cancel
                        </Button>
                      </>
                    )}
                  </div>
                </div>
                {rejectingId === a.id && (
                  <RejectForm
                    appointmentId={a.id}
                    onDone={() => setRejectingId(null)}
                  />
                )}
                {cancellingId === a.id && (
                  <CancelForm
                    appointmentId={a.id}
                    onDone={() => setCancellingId(null)}
                  />
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      {meta && meta.total > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <p className="text-sm text-muted-foreground">
            Showing{" "}
            {Math.min((meta.page - 1) * meta.limit + 1, meta.total)}–
            {Math.min(meta.page * meta.limit, meta.total)} of {meta.total}{" "}
            appointment{meta.total === 1 ? "" : "s"}
          </p>
          <Pagination
            page={meta.page}
            totalPages={meta.totalPages}
            onPageChange={setPage}
            alwaysVisible
          />
        </div>
      )}
    </div>
  );
}
