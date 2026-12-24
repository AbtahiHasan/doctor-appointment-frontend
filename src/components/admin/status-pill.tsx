import { cn } from "@/lib/utils";

type Tone = "amber" | "blue" | "emerald" | "rose" | "slate" | "purple";

const TONES: Record<Tone, { pill: string; dot: string }> = {
  amber: { pill: "bg-amber-50 text-amber-700", dot: "bg-amber-500" },
  blue: { pill: "bg-blue-50 text-blue-700", dot: "bg-blue-500" },
  emerald: { pill: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500" },
  rose: { pill: "bg-rose-50 text-rose-700", dot: "bg-rose-500" },
  slate: { pill: "bg-slate-100 text-slate-600", dot: "bg-slate-400" },
  purple: { pill: "bg-violet-50 text-violet-700", dot: "bg-violet-500" },
};

export function StatusPill({
  tone,
  children,
  withDot = true,
  className,
}: {
  tone: Tone;
  children: React.ReactNode;
  withDot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full py-0.5 pr-2.5 pl-2 text-[12px] font-medium whitespace-nowrap",
        TONES[tone].pill,
        className,
      )}
    >
      {withDot && (
        <span
          aria-hidden
          className={cn("size-1.5 rounded-full", TONES[tone].dot)}
        />
      )}
      {children}
    </span>
  );
}

export function AppointmentStatusPill({ status }: { status: string }) {
  const map: Record<string, { tone: Tone; label: string }> = {
    PENDING: { tone: "amber", label: "Pending" },
    CONFIRMED: { tone: "blue", label: "Confirmed" },
    COMPLETED: { tone: "emerald", label: "Completed" },
    REJECTED: { tone: "rose", label: "Rejected" },
    CANCELLED: { tone: "slate", label: "Cancelled" },
  };
  const entry = map[status] ?? { tone: "slate" as Tone, label: status };
  return <StatusPill tone={entry.tone}>{entry.label}</StatusPill>;
}

export function RolePill({ role }: { role: string }) {
  const map: Record<string, { tone: Tone; label: string }> = {
    PATIENT: { tone: "blue", label: "Patient" },
    DOCTOR: { tone: "emerald", label: "Doctor" },
    ADMIN: { tone: "purple", label: "Admin" },
  };
  const entry = map[role] ?? { tone: "slate" as Tone, label: role };
  return <StatusPill tone={entry.tone}>{entry.label}</StatusPill>;
}

export function ActivePill({ active }: { active: boolean }) {
  return (
    <StatusPill tone={active ? "emerald" : "slate"}>
      {active ? "Active" : "Inactive"}
    </StatusPill>
  );
}

export function PaymentStatusPill({ status }: { status: string }) {
  const map: Record<string, { tone: Tone; label: string }> = {
    PENDING: { tone: "amber", label: "Pending" },
    PAID: { tone: "emerald", label: "Paid" },
    FAILED: { tone: "rose", label: "Failed" },
    CANCELLED: { tone: "slate", label: "Cancelled" },
    REFUNDED: { tone: "purple", label: "Refunded" },
  };
  const entry = map[status] ?? { tone: "slate" as Tone, label: status };
  return <StatusPill tone={entry.tone}>{entry.label}</StatusPill>;
}
