"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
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
import { useCreateDoctor } from "@/hooks/use-admin";
import { ApiError, type Specialization } from "@/lib/api";
import {
  createDoctorSchema,
  type CreateDoctorFormValues,
  type CreateDoctorInput,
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

export function CreateDoctorDialog({
  specializations,
}: {
  specializations: Specialization[];
}) {
  const [open, setOpen] = useState(false);
  const createMutation = useCreateDoctor();
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors },
  } = useForm<CreateDoctorFormValues, unknown, CreateDoctorInput>({
    resolver: zodResolver(createDoctorSchema),
    defaultValues: {
      specialization_id: "",
      is_approved: false,
    },
  });

  const specializationId = useWatch({ control, name: "specialization_id" });

  const onSubmit = (data: CreateDoctorInput) => {
    createMutation.mutate(
      {
        name: data.name,
        email: data.email,
        password: data.password,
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
        is_approved: data.is_approved,
      },
      {
        onSuccess: () => {
          reset({ specialization_id: "", is_approved: false });
          setOpen(false);
        },
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        <Plus className="size-4" />
        Add doctor
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add a doctor</DialogTitle>
          <DialogDescription>
            Creates a doctor account with a local password. The profile stays
            hidden from the public site until approved.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="doctor-name">Full name</Label>
              <Input id="doctor-name" {...register("name")} />
              <FieldError message={errors.name?.message} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="doctor-email">Email</Label>
              <Input id="doctor-email" type="email" {...register("email")} />
              <FieldError message={errors.email?.message} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="doctor-password">Temporary password</Label>
              <Input
                id="doctor-password"
                type="text"
                autoComplete="new-password"
                {...register("password")}
              />
              <FieldError message={errors.password?.message} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="doctor-license">Medical license no.</Label>
              <Input id="doctor-license" {...register("medical_license_number")} />
              <FieldError message={errors.medical_license_number?.message} />
            </div>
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
                  <SelectValue placeholder="Select a specialization" />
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
              <Label htmlFor="doctor-qualification">Qualification</Label>
              <Input id="doctor-qualification" {...register("qualification")} />
              <FieldError message={errors.qualification?.message} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="doctor-experience">Experience (years)</Label>
              <Input
                id="doctor-experience"
                inputMode="numeric"
                {...register("experience_years")}
              />
              <FieldError message={errors.experience_years?.message} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="doctor-fee">Consultation fee (৳)</Label>
              <Input
                id="doctor-fee"
                inputMode="decimal"
                {...register("consultation_fee")}
              />
              <FieldError message={errors.consultation_fee?.message} />
            </div>
            <div className="flex items-center gap-2 pt-6">
              <input
                id="doctor-approved"
                type="checkbox"
                className="size-4 rounded border-input"
                {...register("is_approved")}
              />
              <Label htmlFor="doctor-approved">Approve immediately</Label>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="doctor-bio">Bio</Label>
              <Textarea id="doctor-bio" rows={3} {...register("bio")} />
              <FieldError message={errors.bio?.message} />
            </div>
          </div>

          {createMutation.isError && (
            <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {createMutation.error instanceof ApiError
                ? createMutation.error.message
                : "Could not create the doctor."}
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
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? "Creating…" : "Create doctor"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
