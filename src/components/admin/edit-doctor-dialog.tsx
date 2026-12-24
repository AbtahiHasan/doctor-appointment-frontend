"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useUpdateAdminDoctor } from "@/hooks/use-admin";
import { ApiError, type AdminDoctor, type Specialization } from "@/lib/api";
import {
  updateDoctorSchema,
  type UpdateDoctorFormValues,
  type UpdateDoctorInput,
} from "@/lib/schemas/admin";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-sm text-destructive">{message}</p>;
}

function optionalNumber(value?: string): number | undefined {
  if (!value || value.trim() === "") return undefined;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? undefined : parsed;
}

export function EditDoctorDialog({
  doctor,
  specializations,
}: {
  doctor: AdminDoctor;
  specializations: Specialization[];
}) {
  const [open, setOpen] = useState(false);
  const updateMutation = useUpdateAdminDoctor();
  const {
    register,
    handleSubmit,
    setValue,
    control,
    reset,
    formState: { errors },
  } = useForm<UpdateDoctorFormValues, unknown, UpdateDoctorInput>({
    resolver: zodResolver(updateDoctorSchema),
    defaultValues: {
      specialization_id: doctor.specialization_id,
      medical_license_number: doctor.medical_license_number,
      qualification: doctor.qualification ?? "",
      experience_years:
        doctor.experience_years === null
          ? ""
          : String(doctor.experience_years),
      bio: doctor.bio ?? "",
      consultation_fee:
        doctor.consultation_fee === null
          ? ""
          : String(doctor.consultation_fee),
    },
  });

  const specializationId = useWatch({ control, name: "specialization_id" });

  const onSubmit = (data: UpdateDoctorInput) => {
    updateMutation.mutate(
      {
        id: doctor.id,
        payload: {
          specialization_id: data.specialization_id,
          medical_license_number: data.medical_license_number,
          ...(data.qualification ? { qualification: data.qualification } : {}),
          ...(optionalNumber(data.experience_years) !== undefined
            ? { experience_years: optionalNumber(data.experience_years) }
            : {}),
          ...(data.bio ? { bio: data.bio } : {}),
          ...(optionalNumber(data.consultation_fee) !== undefined
            ? { consultation_fee: optionalNumber(data.consultation_fee) }
            : {}),
        },
      },
      {
        onSuccess: (updated) => {
          reset({
            specialization_id: updated.specialization_id,
            medical_license_number: updated.medical_license_number,
            qualification: updated.qualification ?? "",
            experience_years:
              updated.experience_years === null
                ? ""
                : String(updated.experience_years),
            bio: updated.bio ?? "",
            consultation_fee:
              updated.consultation_fee === null
                ? ""
                : String(updated.consultation_fee),
          });
          setOpen(false);
        },
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Edit doctor profile"
            title="Edit profile"
            className="text-muted-foreground hover:text-foreground"
          />
        }
      >
        <Pencil className="size-3.5" />
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit doctor profile</DialogTitle>
          <DialogDescription>
            Update the professional details shown to patients.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label>Specialization</Label>
              <Select
                items={specializations.map((item) => ({
                  value: item.id,
                  label: item.name,
                }))}
                value={specializationId || ""}
                onValueChange={(value) =>
                  setValue("specialization_id", value ?? "", {
                    shouldValidate: true,
                  })
                }
              >
                <SelectTrigger className="h-9 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {specializations.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError message={errors.specialization_id?.message} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-license">Medical license no.</Label>
              <Input id="edit-license" {...register("medical_license_number")} />
              <FieldError message={errors.medical_license_number?.message} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-qualification">Qualification</Label>
              <Input id="edit-qualification" {...register("qualification")} />
              <FieldError message={errors.qualification?.message} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-experience">Experience (years)</Label>
              <Input
                id="edit-experience"
                inputMode="numeric"
                {...register("experience_years")}
              />
              <FieldError message={errors.experience_years?.message} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-fee">Consultation fee (৳)</Label>
              <Input
                id="edit-fee"
                inputMode="decimal"
                {...register("consultation_fee")}
              />
              <FieldError message={errors.consultation_fee?.message} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="edit-bio">Bio</Label>
              <Textarea id="edit-bio" rows={3} {...register("bio")} />
              <FieldError message={errors.bio?.message} />
            </div>
          </div>

          {updateMutation.isError && (
            <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {updateMutation.error instanceof ApiError
                ? updateMutation.error.message
                : "Could not update the doctor."}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={updateMutation.isPending}>
              {updateMutation.isPending ? "Saving…" : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
