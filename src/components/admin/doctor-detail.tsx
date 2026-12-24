"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { ArrowLeft, Trash2 } from "lucide-react";
import { EditDoctorDialog } from "@/components/admin/edit-doctor-dialog";
import { StatusPill } from "@/components/admin/status-pill";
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
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast";
import {
  useAdminDoctor,
  useAdminDoctorSlots,
  useAdminGenerateSlots,
  useAdminSpecializations,
  useDeleteAdminDoctor,
  useUpdateDoctorApproval,
} from "@/hooks/use-admin";
import { ApiError } from "@/lib/api";
import {
  addDaysISO,
  formatDate,
  formatFee,
  formatTime,
  formatTimeLabel,
  todayISO,
  WEEKDAY_NAMES,
} from "@/lib/format";
import {
  generateSlotsSchema,
  type GenerateSlotsInput,
} from "@/lib/schemas/doctor";
import { cn } from "@/lib/utils";

const SLOT_STATUS_TONES: Record<
  string,
  { tone: "emerald" | "blue" | "slate"; label: string }
> = {
  AVAILABLE: { tone: "emerald", label: "Available" },
  BOOKED: { tone: "blue", label: "Booked" },
  BLOCKED: { tone: "slate", label: "Blocked" },
};

export function AdminDoctorDetail({ id }: { id: string }) {
  const router = useRouter();
  const doctorQuery = useAdminDoctor(id);
  const specializationsQuery = useAdminSpecializations();
  const approveMutation = useUpdateDoctorApproval();
  const generateMutation = useAdminGenerateSlots();
  const deleteMutation = useDeleteAdminDoctor();
  const toast = useToast();

  const [viewDate, setViewDate] = useState(todayISO());
  const slotsQuery = useAdminDoctorSlots(id, viewDate);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<GenerateSlotsInput>({
    resolver: zodResolver(generateSlotsSchema),
    defaultValues: {
      start_date: todayISO(),
      end_date: addDaysISO(todayISO(), 7),
    },
  });

  const doctor = doctorQuery.data;

  if (doctorQuery.isPending) {
    return <p className="text-sm text-muted-foreground">Loading doctor…</p>;
  }

  if (doctorQuery.isError || !doctor) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-destructive">
          Could not load this doctor.
        </p>
        <Link
          href="/admin/doctors"
          className={cn(buttonVariants({ variant: "outline" }))}
        >
          Back to doctors
        </Link>
      </div>
    );
  }

  const onGenerate = (data: GenerateSlotsInput) => {
    generateMutation.mutate(
      { doctorId: doctor.id, payload: data },
      { onSuccess: () => setViewDate(data.start_date) },
    );
  };

  const slots = slotsQuery.data ?? [];

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/doctors"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          All doctors
        </Link>
        <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-[22px] font-semibold tracking-[-0.01em]">
                {doctor.user.name}
              </h1>
              <StatusPill tone={doctor.is_approved ? "emerald" : "amber"}>
                {doctor.is_approved ? "Approved" : "Pending"}
              </StatusPill>
            </div>
            <p className="text-sm text-muted-foreground">
              {doctor.specialization.name} · {doctor.user.email}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <EditDoctorDialog
              doctor={doctor}
              specializations={specializationsQuery.data ?? []}
            />
            <Button
              variant={doctor.is_approved ? "outline" : "default"}
              disabled={approveMutation.isPending}
              onClick={() =>
                approveMutation.mutate(
                  {
                    id: doctor.id,
                    is_approved: !doctor.is_approved,
                  },
                  {
                    onSuccess: () =>
                      toast.success(
                        doctor.is_approved
                          ? "Approval revoked"
                          : "Doctor approved",
                        doctor.user.name,
                      ),
                    onError: (error) =>
                      toast.error(
                        "Could not update the doctor",
                        error instanceof ApiError ? error.message : undefined,
                      ),
                  },
                )
              }
            >
              {doctor.is_approved ? "Revoke approval" : "Approve doctor"}
            </Button>
            <AlertDialog>
              <AlertDialogTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete ${doctor.user.name}`}
                    title="Delete doctor"
                    className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                  />
                }
              >
                <Trash2 className="size-4" />
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    Delete {doctor.user.name}?
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    This removes the doctor profile and their generated slots,
                    then returns the account to a patient. Doctors with
                    appointment history cannot be deleted; revoke approval
                    instead to hide them from the public directory.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    variant="destructive"
                    onClick={() =>
                      deleteMutation.mutate(doctor.id, {
                        onSuccess: () => {
                          toast.success(
                            "Doctor deleted",
                            doctor.user.name,
                          );
                          router.push("/admin/doctors");
                          router.refresh();
                        },
                        onError: (error) =>
                          toast.error(
                            "Could not delete the doctor",
                            error instanceof ApiError
                              ? error.message
                              : undefined,
                          ),
                      })
                    }
                  >
                    Delete doctor
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Professional profile</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid gap-4 sm:grid-cols-2">
              {[
                ["License", doctor.medical_license_number],
                ["Qualification", doctor.qualification ?? "—"],
                [
                  "Experience",
                  doctor.experience_years === null
                    ? "—"
                    : `${doctor.experience_years} year${doctor.experience_years === 1 ? "" : "s"}`,
                ],
                ["Consultation fee", formatFee(doctor.consultation_fee)],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                    {label}
                  </dt>
                  <dd className="mt-0.5 text-sm">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 border-t border-border pt-4">
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                Bio
              </p>
              <p className="mt-1 text-sm whitespace-pre-line text-muted-foreground">
                {doctor.bio || "No bio provided."}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Availability</CardTitle>
          </CardHeader>
          <CardContent>
            {(doctor.availability ?? []).length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No availability configured.
              </p>
            ) : (
              <ul className="space-y-2">
                {(doctor.availability ?? []).map((slot) => (
                  <li
                    key={slot.id}
                    className="flex items-center justify-between gap-2 text-sm"
                  >
                    <span className="font-medium">
                      {WEEKDAY_NAMES[slot.day_of_week]}
                    </span>
                    <span className="text-muted-foreground">
                      {formatTimeLabel(slot.start_time)} –{" "}
                      {formatTimeLabel(slot.end_time)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-4 text-xs text-muted-foreground">
              {doctor.availability?.[0]?.slot_duration_minutes
                ? `${doctor.availability[0].slot_duration_minutes}-minute slots`
                : "\u00a0"}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Generate slots</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <form
            onSubmit={handleSubmit(onGenerate)}
            noValidate
            className="flex flex-wrap items-end gap-3"
          >
            <div className="space-y-2">
              <Label htmlFor="admin-start">From</Label>
              <Input id="admin-start" type="date" {...register("start_date")} />
              {errors.start_date && (
                <p className="text-sm text-destructive">
                  {errors.start_date.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="admin-end">To</Label>
              <Input id="admin-end" type="date" {...register("end_date")} />
              {errors.end_date && (
                <p className="text-sm text-destructive">
                  {errors.end_date.message}
                </p>
              )}
            </div>
            <Button type="submit" disabled={generateMutation.isPending}>
              {generateMutation.isPending ? "Generating…" : "Generate"}
            </Button>
          </form>

          {generateMutation.isError && (
            <p className="text-sm text-destructive">
              {generateMutation.error instanceof ApiError
                ? generateMutation.error.message
                : "Could not generate slots."}
            </p>
          )}
          {generateMutation.isSuccess && (
            <p className="text-sm text-green-700">
              Generated {generateMutation.data.created} slot
              {generateMutation.data.created === 1 ? "" : "s"}.
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4">
            <Label htmlFor="admin-view-date">View slots for</Label>
            <Input
              id="admin-view-date"
              type="date"
              value={viewDate}
              onChange={(event) => setViewDate(event.target.value)}
              className="w-44"
            />
            <span className="text-sm text-muted-foreground">
              {formatDate(viewDate)}
            </span>
          </div>

          {slotsQuery.isPending ? (
            <p className="text-sm text-muted-foreground">Loading slots…</p>
          ) : slots.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No slots for this date.
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {slots.map((slot) => {
                const entry = SLOT_STATUS_TONES[slot.status] ?? {
                  tone: "slate" as const,
                  label: slot.status,
                };
                return (
                  <StatusPill
                    key={slot.id}
                    tone={entry.tone}
                    className="tabular-nums"
                  >
                    {formatTime(slot.start_time)} · {entry.label}
                  </StatusPill>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
