"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useCreateAvailability,
  useDeleteAvailability,
  useMyAvailability,
} from "@/hooks/use-doctor";
import { ApiError } from "@/lib/api";
import { formatTime } from "@/lib/format";
import {
  availabilitySchema,
  type AvailabilityFormValues,
  type AvailabilityInput,
} from "@/lib/schemas/doctor";

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-sm text-destructive">{message}</p>;
}

export default function DoctorAvailabilityPage() {
  const availabilityQuery = useMyAvailability();
  const createMutation = useCreateAvailability();
  const deleteMutation = useDeleteAvailability();
  const {
    register,
    handleSubmit,
    setValue,
    control,
    reset,
    formState: { errors },
  } = useForm<AvailabilityFormValues, unknown, AvailabilityInput>({
    resolver: zodResolver(availabilitySchema),
    defaultValues: { slot_duration_minutes: 30 },
  });

  const availability = availabilityQuery.data ?? [];
  const dayOfWeek = useWatch({ control, name: "day_of_week" });

  const onSubmit = (data: AvailabilityInput) => {
    createMutation.mutate(data, {
      onSuccess: () => reset({ slot_duration_minutes: 30 }),
    });
  };

  function handleDelete(id: string) {
    if (!window.confirm("Delete this availability window?")) return;
    deleteMutation.mutate(id);
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Availability</h1>
        <p className="text-sm text-muted-foreground">
          Your weekly working hours. Slots are generated from these windows.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add availability</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="grid gap-4 sm:grid-cols-2"
          >
            {createMutation.isError && (
              <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive sm:col-span-2">
                {createMutation.error instanceof ApiError
                  ? createMutation.error.message
                  : "Could not add availability."}
              </p>
            )}
            <div className="space-y-2">
              <Label>Day of week</Label>
              <Select
                items={DAY_NAMES.map((name, i) => ({
                  value: String(i),
                  label: name,
                }))}
                value={
                  dayOfWeek === undefined || dayOfWeek === null
                    ? undefined
                    : String(dayOfWeek)
                }
                onValueChange={(v) => {
                  if (v !== null) setValue("day_of_week", Number(v), { shouldValidate: true });
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a day" />
                </SelectTrigger>
                <SelectContent>
                  {DAY_NAMES.map((name, i) => (
                    <SelectItem key={name} value={String(i)}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError message={errors.day_of_week?.message} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="slot_duration_minutes">Slot duration (minutes)</Label>
              <Input
                id="slot_duration_minutes"
                type="number"
                min={5}
                step={5}
                {...register("slot_duration_minutes", {
                  setValueAs: (v) => (v === "" ? undefined : Number(v)),
                })}
              />
              <FieldError message={errors.slot_duration_minutes?.message} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="start_time">Start time</Label>
              <Input id="start_time" type="time" {...register("start_time")} />
              <FieldError message={errors.start_time?.message} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="end_time">End time</Label>
              <Input id="end_time" type="time" {...register("end_time")} />
              <FieldError message={errors.end_time?.message} />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending ? "Adding…" : "Add availability"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Weekly schedule</CardTitle>
        </CardHeader>
        <CardContent>
          {availabilityQuery.isPending ? (
            <p className="text-sm text-muted-foreground">Loading availability…</p>
          ) : availabilityQuery.isError ? (
            <p className="text-sm text-destructive">
              Could not load availability. Please refresh the page.
            </p>
          ) : availability.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No availability set yet. Add your first window above.
            </p>
          ) : (
            <div className="space-y-4">
              {DAY_NAMES.map((dayName, dayIndex) => {
                const daySlots = availability.filter(
                  (a) => a.day_of_week === dayIndex,
                );
                if (daySlots.length === 0) return null;
                return (
                  <div key={dayName}>
                    <p className="pb-1 text-sm font-medium">{dayName}</p>
                    <ul className="divide-y divide-border">
                      {daySlots.map((slotWindow) => (
                        <li
                          key={slotWindow.id}
                          className="flex items-center justify-between gap-3 py-2 text-sm"
                        >
                          <span>
                            {formatTime(slotWindow.start_time)} –{" "}
                            {formatTime(slotWindow.end_time)}
                            <span className="text-muted-foreground">
                              {" "}
                              · {slotWindow.slot_duration_minutes} min slots
                              {!slotWindow.is_active ? " · inactive" : ""}
                            </span>
                          </span>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Delete availability window"
                            title="Delete window"
                            disabled={deleteMutation.isPending}
                            onClick={() => handleDelete(slotWindow.id)}
                            className="text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
