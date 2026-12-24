"use client";

import { useEffect, useState } from "react";
import { Banknote, Clock3, ReceiptText, Wallet } from "lucide-react";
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
import { PaymentStatusPill } from "@/components/admin/status-pill";
import { Card, CardContent } from "@/components/ui/card";
import { useAdminPayments, useAdminStats } from "@/hooks/use-admin";
import {
  formatDate,
  formatFee,
  formatRelativeTime,
  formatTime,
} from "@/lib/format";

const STATUS_OPTIONS = [
  { value: "ALL", label: "All statuses" },
  { value: "PENDING", label: "Pending" },
  { value: "PAID", label: "Paid" },
  { value: "FAILED", label: "Failed" },
  { value: "CANCELLED", label: "Cancelled" },
  { value: "REFUNDED", label: "Refunded" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "amount_desc", label: "Amount · high to low" },
  { value: "amount_asc", label: "Amount · low to high" },
];

function SummaryTile({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: string;
  hint: string;
  icon: typeof Wallet;
}) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[12px] font-medium text-muted-foreground">
            {label}
          </p>
          <Icon className="size-4 text-muted-foreground/50" />
        </div>
        <p className="mt-3 text-[24px] leading-none font-semibold tracking-[-0.02em] tabular-nums">
          {value}
        </p>
        <p className="mt-2 text-[12px] text-muted-foreground">{hint}</p>
      </CardContent>
    </Card>
  );
}

export default function AdminPaymentsPage() {
  const [status, setStatus] = useState("ALL");
  const [sort, setSort] = useState("newest");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  useEffect(() => {
    const timeout = setTimeout(() => setSearch(searchInput.trim()), 300);
    return () => clearTimeout(timeout);
  }, [searchInput]);

  const statsQuery = useAdminStats();
  const stats = statsQuery.data;
  const paymentsQuery = useAdminPayments({
    status: status === "ALL" ? undefined : status,
    sort,
    from: from || undefined,
    to: to || undefined,
    q: search || undefined,
    page,
    limit,
  });

  const payments = paymentsQuery.data?.items ?? [];
  const meta = paymentsQuery.data?.meta;
  const filtersActive =
    status !== "ALL" ||
    sort !== "newest" ||
    Boolean(from) ||
    Boolean(to) ||
    search.length > 0;

  const resetFilters = () => {
    setStatus("ALL");
    setSort("newest");
    setFrom("");
    setTo("");
    setSearchInput("");
    setSearch("");
    setPage(1);
  };

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Revenue"
        title="Payments"
        description="Every SSLCommerz transaction on the platform, verified server-side before an appointment is confirmed."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryTile
          label="Collected revenue"
          value={formatFee(stats?.payments.revenue ?? 0)}
          hint={`${stats?.payments.PAID ?? 0} successful payments`}
          icon={Wallet}
        />
        <SummaryTile
          label="Transactions"
          value={String(stats?.payments.total ?? 0)}
          hint="All checkout attempts"
          icon={ReceiptText}
        />
        <SummaryTile
          label="Awaiting payment"
          value={String(stats?.payments.PENDING ?? 0)}
          hint="Bookings with an unpaid checkout"
          icon={Clock3}
        />
        <SummaryTile
          label="Failed / cancelled"
          value={String(
            (stats?.payments.FAILED ?? 0) + (stats?.payments.CANCELLED ?? 0),
          )}
          hint="Checkout attempts that did not settle"
          icon={Banknote}
        />
      </div>

      <TableCard>
        <TableToolbar>
          <ToolbarGroup>
            <SearchField
              value={searchInput}
              onChange={(value) => {
                setSearchInput(value);
                setPage(1);
              }}
              placeholder="Search transaction or patient"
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
              <AdminTH>Transaction</AdminTH>
              <AdminTH>Patient</AdminTH>
              <AdminTH className="hidden lg:table-cell">Doctor</AdminTH>
              <AdminTH className="hidden md:table-cell">Created</AdminTH>
              <AdminTH className="text-right">Amount</AdminTH>
              <AdminTH>Status</AdminTH>
            </AdminTR>
          </AdminTHead>
          {paymentsQuery.isPending ? (
            <TableSkeleton columns={6} />
          ) : paymentsQuery.isError ? (
            <TableError
              colSpan={6}
              onRetry={() => paymentsQuery.refetch()}
            />
          ) : payments.length === 0 ? (
            <TableEmpty
              colSpan={6}
              icon={<ReceiptText className="size-5" />}
              title="No payments found"
              description="No transaction matches this filter. Try widening the date range or resetting the filters."
            />
          ) : (
            <AdminTBody>
              {payments.map((payment) => (
                <AdminTR key={payment.id}>
                  <AdminTD>
                    <p className="font-mono text-[12px]">
                      {payment.transaction_id}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {payment.payment_method}
                      {payment.card_type ? ` · ${payment.card_type}` : ""}
                    </p>
                  </AdminTD>
                  <AdminTD>
                    <IdentityCell
                      name={payment.appointment.patient.user.name}
                      email={payment.appointment.patient.user.email}
                      src={payment.appointment.patient.user.avatar_url}
                    />
                  </AdminTD>
                  <AdminTD className="hidden lg:table-cell">
                    <IdentityCell
                      name={payment.appointment.slot.doctor_profile.user.name}
                      src={
                        payment.appointment.slot.doctor_profile.user.avatar_url
                      }
                      meta={
                        payment.appointment.slot.doctor_profile.specialization
                          .name
                      }
                    />
                  </AdminTD>
                  <AdminTD className="hidden text-[12px] text-muted-foreground md:table-cell">
                    <p>
                      {formatDate(payment.created_at)},{" "}
                      {formatTime(payment.created_at)}
                    </p>
                    <p className="text-[11px]">
                      {formatRelativeTime(payment.created_at)}
                    </p>
                  </AdminTD>
                  <AdminTD className="text-right font-medium tabular-nums">
                    {formatFee(payment.amount)}
                    <p className="text-[11px] text-muted-foreground">
                      {payment.currency}
                    </p>
                  </AdminTD>
                  <AdminTD>
                    <PaymentStatusPill status={payment.status} />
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
            itemLabel="payment"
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
