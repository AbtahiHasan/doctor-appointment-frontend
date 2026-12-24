"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useGenerateSlots, useMyDoctorProfile } from "@/hooks/use-doctor";
import { useDoctorSlots } from "@/hooks/use-patient";
import { ApiError } from "@/lib/api";
import { formatDate, formatTime } from "@/lib/format";
import {
  generateSlotsSchema,
  type GenerateSlotsInput,
} from "@/lib/schemas/doctor";
import { cn } from "@/lib/utils";

const SLOT_STATUS_CLASSES: Record<string, string> = {
  AVAILABLE: "border-green-200 bg-green-50 text-green-700",
  BOOKED: "border-blue-200 bg-blue-50 text-blue-700",
  BLOCKED: "border-slate-200 bg-slate-50 text-slate-600",
};

export default function DoctorSlotsPage() {
  const profileQuery = useMyDoctorProfile();
  const generateMutation = useGenerateSlots();
  const [viewDate, setViewDate] = useState("");
  const doctorId = profileQuery.data?.id;
  const slotsQuery = useDoctorSlots(doctorId, viewDate || undefined);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<GenerateSlotsInput>({
    resolver: zodResolver(generateSlotsSchema),
  });

  const onSubmit = (data: GenerateSlotsInput) => {
    if (!doctorId) return;
    generateMutation.mutate(
      { doctorId, payload: data },
      { onSuccess: () => setViewDate(data.start_date) },
    );
  }

  const slots = slotsQuery.data ?? [];

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Slots</h1>
        <p className="text-sm text-muted-foreground">
          Generate bookable slots from your availability, then review them by
          date.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Generate slots</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="flex flex-wrap items-end gap-4"
          >
            <div className="space-y-2">
              <Label htmlFor="start_date">From</Label>
              <Input id="start_date" type="date" {...register("start_date")} />
              {errors.start_date && (
                <p className="text-sm text-destructive">
                  {errors.start_date.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="end_date">To</Label>
              <Input id="end_date" type="date" {...register("end_date")} />
              {errors.end_date && (
                <p className="text-sm text-destructive">
                  {errors.end_date.message}
                </p>
              )}
            </div>
            <Button
              type="submit"
              disabled={generateMutation.isPending || !doctorId}
            >
              {generateMutation.isPending ? "Generating…" : "Generate slots"}
            </Button>
          </form>
          {generateMutation.isError && (
            <p className="mt-4 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {generateMutation.error instanceof ApiError
                ? generateMutation.error.message
                : "Could not generate slots."}
            </p>
          )}
          {generateMutation.isSuccess && (
            <p className="mt-4 rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">
              Created {generateMutation.data.created} new slot(s).
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Slots by date</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="max-w-xs space-y-2">
            <Label htmlFor="view_date">Date</Label>
            <Input
              id="view_date"
              type="date"
              value={viewDate}
              onChange={(e) => setViewDate(e.target.value)}
            />
          </div>
          {!viewDate ? (
            <p className="text-sm text-muted-foreground">
              Pick a date to see your slots.
            </p>
          ) : slotsQuery.isPending ? (
            <p className="text-sm text-muted-foreground">Loading slots…</p>
          ) : slotsQuery.isError ? (
            <p className="text-sm text-destructive">
              Could not load slots. Please refresh the page.
            </p>
          ) : slots.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No slots on {formatDate(viewDate)}. Generate slots for this
              date range above.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {slots.map((slot) => (
                <div
                  key={slot.id}
                  className="flex items-center justify-between gap-2 rounded-md border border-border px-3 py-2"
                >
                  <span className="text-sm">
                    {formatTime(slot.start_time)} – {formatTime(slot.end_time)}
                  </span>
                  <Badge
                    variant="outline"
                    className={cn(
                      "font-medium",
                      SLOT_STATUS_CLASSES[slot.status] ??
                        SLOT_STATUS_CLASSES.BLOCKED,
                    )}
                  >
                    {slot.status.charAt(0) +
                      slot.status.slice(1).toLowerCase()}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
