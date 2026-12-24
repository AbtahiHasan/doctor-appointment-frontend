"use client";

import { useState } from "react";
import { CreditCard, Loader2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { useCancelAppointment } from "@/hooks/use-patient";
import { useInitiatePayment } from "@/hooks/use-payments";
import { ApiError, type Appointment } from "@/lib/api";
import { formatDateLong, formatTimeLabel } from "@/lib/format";
import { cn } from "@/lib/utils";

export function AppointmentActions({
  appointment,
  className,
  compact,
}: {
  appointment: Appointment;
  className?: string;
  compact?: boolean;
}) {
  const toast = useToast();
  const cancelMutation = useCancelAppointment();
  const payMutation = useInitiatePayment();
  const isPaid = appointment.payments?.[0]?.status === "PAID";
  const showPayNow =
    appointment.status === "PENDING" &&
    !isPaid &&
    Number(appointment.consultation_fee ?? 0) > 0;
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");

  const doctor = appointment.slot.doctor_profile;
  const when = `${formatDateLong(appointment.slot.slot_date)} at ${formatTimeLabel(appointment.slot.start_time)}`;
  const canManage =
    appointment.status === "PENDING" || appointment.status === "CONFIRMED";
  if (!canManage) return null;

  function close() {
    if (cancelMutation.isPending) return;
    setOpen(false);
    setReason("");
  }

  function submit() {
    cancelMutation.mutate(
      { id: appointment.id, reason: reason.trim() || undefined },
      {
        onSuccess: () => {
          toast.success(
            "Appointment cancelled",
            isPaid
              ? "The slot is open again and your payment has been queued for refund."
              : "The slot is open again.",
          );
          setOpen(false);
          setReason("");
        },
        onError: (error) => {
          toast.error(
            "Could not cancel",
            error instanceof ApiError
              ? error.message
              : "Please try again in a moment.",
          );
        },
      },
    );
  }

  return (
    <>
      <div className={cn("flex flex-wrap items-center gap-2", className)}>
        {showPayNow && (
          <Button
            size={compact ? "sm" : "default"}
            className="h-8"
            disabled={payMutation.isPending}
            onClick={() => payMutation.mutate(appointment.id)}
          >
            {payMutation.isPending ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <CreditCard className="size-3.5" />
            )}
            Pay now
          </Button>
        )}
        <Button
          variant="ghost"
          size={compact ? "sm" : "default"}
          className="h-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
          onClick={() => setOpen(true)}
        >
          <XCircle className="size-3.5" />
          Cancel
        </Button>
      </div>

      <Dialog open={open} onOpenChange={(next) => !next && close()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel this appointment?</DialogTitle>
            <DialogDescription>
              Your {when} visit with {doctor.user.name} will be cancelled. The
              slot becomes available to other patients.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-1.5">
            <label
              htmlFor="cancellation-reason"
              className="text-sm font-medium"
            >
              Reason{" "}
              <span className="font-normal text-muted-foreground">
                (optional)
              </span>
            </label>
            <Textarea
              id="cancellation-reason"
              value={reason}
              maxLength={1000}
              rows={3}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Let the doctor know why, if you like"
            />
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={close}
              disabled={cancelMutation.isPending}
            >
              Keep appointment
            </Button>
            <Button
              variant="destructive"
              onClick={submit}
              disabled={cancelMutation.isPending}
            >
              {cancelMutation.isPending && (
                <Loader2 className="size-4 animate-spin" />
              )}
              Cancel appointment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
