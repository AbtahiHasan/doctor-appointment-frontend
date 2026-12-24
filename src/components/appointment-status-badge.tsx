import { Badge } from "@/components/ui/badge";
import type { AppointmentStatus, PaymentStatus } from "@/lib/api";
import { cn } from "@/lib/utils";

const STATUS_CLASSES: Record<AppointmentStatus, string> = {
  PENDING: "border-amber-200 bg-amber-50 text-amber-700",
  CONFIRMED: "border-blue-200 bg-blue-50 text-blue-700",
  COMPLETED: "border-green-200 bg-green-50 text-green-700",
  CANCELLED: "border-slate-200 bg-slate-50 text-slate-600",
  REJECTED: "border-red-200 bg-red-50 text-red-700",
};

export function AppointmentStatusBadge({
  status,
}: {
  status: AppointmentStatus;
}) {
  return (
    <Badge variant="outline" className={cn("font-medium", STATUS_CLASSES[status])}>
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </Badge>
  );
}

const PAYMENT_CLASSES: Record<PaymentStatus, string> = {
  PENDING: "border-amber-200 bg-amber-50 text-amber-700",
  PAID: "border-green-200 bg-green-50 text-green-700",
  FAILED: "border-red-200 bg-red-50 text-red-700",
  CANCELLED: "border-slate-200 bg-slate-50 text-slate-600",
  REFUNDED: "border-slate-200 bg-slate-50 text-slate-600",
};

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const label = status === "PAID" ? "Paid" : status === "PENDING" ? "Payment pending" : status.charAt(0) + status.slice(1).toLowerCase();
  return (
    <Badge variant="outline" className={cn("font-medium", PAYMENT_CLASSES[status])}>
      {label}
    </Badge>
  );
}
