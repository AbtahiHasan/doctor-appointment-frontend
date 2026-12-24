"use client";

import { type ReactNode } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Search,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Shell                                                               */
/* ------------------------------------------------------------------ */

export function TableCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/8 shadow-[0_1px_2px_rgb(15_23_42/0.03)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function TableToolbar({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 border-b border-border/70 px-4 py-3.5 sm:px-5 lg:flex-row lg:items-center lg:justify-between",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function ToolbarGroup({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Controls                                                            */
/* ------------------------------------------------------------------ */

export function SearchField({
  value,
  onChange,
  placeholder,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  className?: string;
}) {
  return (
    <div className={cn("relative w-full sm:w-64", className)}>
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-9 pr-8 pl-9 text-[13px]"
        aria-label={placeholder}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-muted-foreground transition-colors hover:text-foreground"
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  );
}

export function SegmentedFilter<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string; count?: number }[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="inline-flex w-fit items-center gap-0.5 rounded-lg bg-muted/70 p-0.5">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          className={cn(
            "rounded-[7px] px-3 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors",
            value === option.value
              ? "bg-card text-foreground shadow-sm ring-1 ring-border/70"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {option.label}
          {option.count !== undefined && (
            <span
              className={cn(
                "ml-1.5 text-[11px] tabular-nums",
                value === option.value
                  ? "text-muted-foreground"
                  : "text-muted-foreground/70",
              )}
            >
              {option.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

export function FilterSelect({
  value,
  onChange,
  items,
  placeholder,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  items: { value: string; label: string }[];
  placeholder?: string;
  className?: string;
}) {
  return (
    <Select
      items={items}
      value={value}
      onValueChange={(next) => {
        if (next) onChange(next);
      }}
    >
      <SelectTrigger
        className={cn("h-9 w-full text-[13px] sm:w-auto sm:min-w-40", className)}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function ResetFilters({
  onClick,
  visible,
}: {
  onClick: () => void;
  visible: boolean;
}) {
  if (!visible) return null;
  return (
    <button
      type="button"
      onClick={onClick}
      className="px-1 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground"
    >
      Reset
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Table                                                               */
/* ------------------------------------------------------------------ */

export function AdminTable({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full caption-bottom text-[13px]">{children}</table>
    </div>
  );
}

export function AdminTHead({ children }: { children: ReactNode }) {
  return <thead className="bg-muted/40">{children}</thead>;
}

export function AdminTH({
  children,
  className,
  ...props
}: React.ComponentProps<"th">) {
  return (
    <th
      className={cn(
        "h-10 px-4 text-left align-middle text-[12px] font-medium whitespace-nowrap text-muted-foreground first:pl-5 last:pr-5",
        className,
      )}
      {...props}
    >
      {children}
    </th>
  );
}

export function AdminTBody({ children }: { children: ReactNode }) {
  return <tbody>{children}</tbody>;
}

export function AdminTR({
  children,
  className,
  ...props
}: React.ComponentProps<"tr">) {
  return (
    <tr
      className={cn(
        "border-t border-border/60 transition-colors hover:bg-muted/25",
        className,
      )}
      {...props}
    >
      {children}
    </tr>
  );
}

export function AdminTD({
  children,
  className,
  ...props
}: React.ComponentProps<"td">) {
  return (
    <td
      className={cn(
        "px-4 py-3.5 align-middle first:pl-5 last:pr-5",
        className,
      )}
      {...props}
    >
      {children}
    </td>
  );
}

export function TableEmpty({
  colSpan,
  icon,
  title,
  description,
  action,
}: {
  colSpan: number;
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <AdminTBody>
      <tr>
        <td colSpan={colSpan} className="px-6 py-14 text-center">
          <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
            {icon}
          </span>
          <p className="mt-3 text-sm font-medium text-foreground">{title}</p>
          <p className="mx-auto mt-1 max-w-sm text-[13px] text-muted-foreground">
            {description}
          </p>
          {action && <div className="mt-4 flex justify-center">{action}</div>}
        </td>
      </tr>
    </AdminTBody>
  );
}

export function TableSkeleton({
  columns,
  rows = 5,
}: {
  columns: number;
  rows?: number;
}) {
  return (
    <AdminTBody>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <tr key={rowIndex} className="border-t border-border/60">
          {Array.from({ length: columns }).map((__, colIndex) => (
            <td
              key={colIndex}
              className="px-4 py-4 first:pl-5 last:pr-5"
            >
              {colIndex === 0 ? (
                <div className="flex items-center gap-3">
                  <div className="size-8 animate-pulse rounded-full bg-muted" />
                  <div className="space-y-1.5">
                    <div className="h-3 w-28 animate-pulse rounded bg-muted" />
                    <div className="h-2.5 w-36 animate-pulse rounded bg-muted/70" />
                  </div>
                </div>
              ) : (
                <div
                  className="h-3 animate-pulse rounded bg-muted/80"
                  style={{ width: `${55 + ((rowIndex + colIndex) % 4) * 10}%` }}
                />
              )}
            </td>
          ))}
        </tr>
      ))}
    </AdminTBody>
  );
}

export function TableError({
  colSpan,
  onRetry,
}: {
  colSpan: number;
  onRetry: () => void;
}) {
  return (
    <AdminTBody>
      <tr>
        <td colSpan={colSpan} className="px-6 py-12 text-center">
          <p className="text-sm font-medium text-foreground">
            We couldn&apos;t load this data
          </p>
          <p className="mt-1 text-[13px] text-muted-foreground">
            Something went wrong on our end. Try again in a moment.
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={onRetry}
          >
            Try again
          </Button>
        </td>
      </tr>
    </AdminTBody>
  );
}

/* ------------------------------------------------------------------ */
/* Footer & pagination                                                 */
/* ------------------------------------------------------------------ */

function buildPageItems(page: number, totalPages: number) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const candidates = new Set(
    [1, totalPages, page - 1, page, page + 1].filter(
      (value) => value >= 1 && value <= totalPages,
    ),
  );
  const sorted = [...candidates].sort((a, b) => a - b);
  const items: (number | "gap")[] = [];

  sorted.forEach((value, index) => {
    if (index > 0 && value - sorted[index - 1] > 1) {
      items.push("gap");
    }
    items.push(value);
  });

  return items;
}

export function TablePagination({
  page,
  totalPages,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;
  const items = buildPageItems(page, totalPages);

  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        aria-label="First page"
        disabled={page <= 1}
        onClick={() => onPageChange(1)}
        className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
      >
        <ChevronsLeft className="size-4" />
      </button>
      <button
        type="button"
        aria-label="Previous page"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
      >
        <ChevronLeft className="size-4" />
      </button>
      {items.map((item, index) =>
        item === "gap" ? (
          <span
            key={`gap-${index}`}
            className="flex size-8 items-center justify-center text-xs text-muted-foreground"
          >
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            aria-label={`Page ${item}`}
            aria-current={item === page ? "page" : undefined}
            onClick={() => onPageChange(item)}
            className={cn(
              "flex size-8 items-center justify-center rounded-lg text-[13px] font-medium tabular-nums transition-colors",
              item === page
                ? "bg-foreground text-background shadow-sm"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {item}
          </button>
        ),
      )}
      <button
        type="button"
        aria-label="Next page"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
      >
        <ChevronRight className="size-4" />
      </button>
      <button
        type="button"
        aria-label="Last page"
        disabled={page >= totalPages}
        onClick={() => onPageChange(totalPages)}
        className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
      >
        <ChevronsRight className="size-4" />
      </button>
    </div>
  );
}

export function TableFooter({
  page,
  limit,
  total,
  totalPages,
  itemLabel,
  onPageChange,
  onLimitChange,
}: {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  itemLabel: string;
  onPageChange: (page: number) => void;
  onLimitChange?: (limit: number) => void;
}) {
  const start = total === 0 ? 0 : (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  return (
    <div className="flex flex-col gap-3 border-t border-border/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div className="flex items-center gap-3 text-[12px] text-muted-foreground">
        <span>
          Showing <span className="font-medium text-foreground">{start}</span>–
          <span className="font-medium text-foreground">{end}</span> of{" "}
          <span className="font-medium text-foreground">{total}</span>{" "}
          {itemLabel}
          {total === 1 ? "" : "s"}
        </span>
        {onLimitChange && (
          <span className="hidden items-center gap-1.5 sm:flex">
            <span aria-hidden>·</span>
            <label htmlFor="page-size" className="sr-only">
              Rows per page
            </label>
            <select
              id="page-size"
              value={limit}
              onChange={(event) => onLimitChange(Number(event.target.value))}
              className="rounded-md bg-transparent py-0.5 pr-1 text-[12px] font-medium text-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              {[10, 20, 50].map((size) => (
                <option key={size} value={size}>
                  {size} / page
                </option>
              ))}
            </select>
          </span>
        )}
      </div>
      <TablePagination page={page} totalPages={totalPages} onPageChange={onPageChange} />
    </div>
  );
}
