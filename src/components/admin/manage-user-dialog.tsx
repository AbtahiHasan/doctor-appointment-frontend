"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Settings2 } from "lucide-react";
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
import { useToast } from "@/components/ui/toast";
import { useMe } from "@/hooks/use-auth";
import {
  useAdminSpecializations,
  useUpdateAdminUser,
  type UpdateUserPayload,
} from "@/hooks/use-admin";
import { ApiError, type AdminUser } from "@/lib/api";
import {
  manageUserSchema,
  type ManageUserFormValues,
  type ManageUserInput,
} from "@/lib/schemas/admin";

const ROLE_OPTIONS = [
  { value: "PATIENT", label: "Patient" },
  { value: "DOCTOR", label: "Doctor" },
  { value: "ADMIN", label: "Admin" },
];

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-sm text-destructive">{message}</p>;
}

function optionalNumber(value?: string): number | undefined {
  if (!value || value.trim() === "") return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function defaultsFor(user: AdminUser): ManageUserFormValues {
  const doctor = user.doctor_profile;
  return {
    name: user.name,
    email: user.email,
    phone: user.phone ?? "",
    password: "",
    role: (user.role as ManageUserFormValues["role"]) ?? "PATIENT",
    is_active: user.is_active,
    date_of_birth: user.patient_profile?.date_of_birth?.slice(0, 10) ?? "",
    address: user.patient_profile?.address ?? "",
    specialization_id: doctor?.specialization_id ?? "",
    medical_license_number: doctor?.medical_license_number ?? "",
    qualification: doctor?.qualification ?? "",
    experience_years: doctor?.experience_years?.toString() ?? "",
    bio: doctor?.bio ?? "",
    consultation_fee:
      doctor?.consultation_fee != null ? String(doctor.consultation_fee) : "",
    is_approved: doctor?.is_approved ?? false,
  };
}

export function ManageUserDialog({ user }: { user: AdminUser }) {
  const [open, setOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const toast = useToast();
  const meQuery = useMe();
  const specializationsQuery = useAdminSpecializations();
  const updateMutation = useUpdateAdminUser();

  const isSelf = meQuery.data?.id === user.id;
  const hasDoctorProfile = Boolean(user.doctor_profile);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors },
  } = useForm<ManageUserFormValues, unknown, ManageUserInput>({
    resolver: zodResolver(manageUserSchema),
    defaultValues: defaultsFor(user),
  });

  const role = useWatch({ control, name: "role" });
  const isActive = useWatch({ control, name: "is_active" });
  const isApproved = useWatch({ control, name: "is_approved" });
  const specializationId = useWatch({ control, name: "specialization_id" });
  const showDoctorFields = role === "DOCTOR";
  const showPatientFields = role === "PATIENT";

  const onSubmit = (data: ManageUserInput) => {
    setFormError(null);

    const needsDoctorProfile = data.role === "DOCTOR" && !hasDoctorProfile;
    if (
      needsDoctorProfile &&
      (!data.specialization_id || !data.medical_license_number)
    ) {
      setFormError(
        "A specialization and medical license number are required to promote this user to doctor.",
      );
      return;
    }

    const payload: UpdateUserPayload = {
      name: data.name,
      email: data.email,
      phone: data.phone?.trim() ? data.phone.trim() : null,
    };

    if (data.password) payload.password = data.password;

    // Self-service guards: never send role/status for your own account.
    if (!isSelf) {
      payload.role = data.role;
      payload.is_active = data.is_active;
    }

    if (data.role === "PATIENT") {
      payload.date_of_birth = data.date_of_birth || null;
      payload.address = data.address?.trim() ? data.address.trim() : null;
    }

    if (data.role === "DOCTOR") {
      if (data.specialization_id) {
        payload.specialization_id = data.specialization_id;
      }
      if (data.medical_license_number) {
        payload.medical_license_number = data.medical_license_number;
      }
      payload.qualification = data.qualification?.trim()
        ? data.qualification.trim()
        : null;
      payload.bio = data.bio?.trim() ? data.bio.trim() : null;
      payload.is_approved = data.is_approved;

      const experience = optionalNumber(data.experience_years);
      if (experience !== undefined) payload.experience_years = experience;

      const fee = optionalNumber(data.consultation_fee);
      if (fee !== undefined) payload.consultation_fee = fee;
    }

    updateMutation.mutate(
      { id: user.id, payload },
      {
        onSuccess: (updated) => {
          reset(defaultsFor(updated));
          setOpen(false);
          toast.success("User updated", updated.name);
        },
        onError: (error) => {
          if (error instanceof ApiError) {
            setFormError(error.message);
            toast.error("Could not update the user", error.message);
          }
        },
      },
    );
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) reset(defaultsFor(user));
        if (!next) setFormError(null);
      }}
    >
      <DialogTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Manage ${user.name}`}
            title="Manage user"
            className="text-muted-foreground hover:text-foreground"
          />
        }
      >
        <Settings2 className="size-3.5" />
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Manage user</DialogTitle>
          <DialogDescription>
            Update account details, access, and profile information for{" "}
            {user.name}.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          <section className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Account
            </h3>

            <div className="space-y-2">
              <Label htmlFor={`name-${user.id}`}>Full name</Label>
              <Input id={`name-${user.id}`} {...register("name")} />
              <FieldError message={errors.name?.message} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor={`email-${user.id}`}>Email</Label>
                <Input
                  id={`email-${user.id}`}
                  type="email"
                  {...register("email")}
                />
                <FieldError message={errors.email?.message} />
              </div>
              <div className="space-y-2">
                <Label htmlFor={`phone-${user.id}`}>Phone</Label>
                <Input
                  id={`phone-${user.id}`}
                  placeholder="Optional"
                  {...register("phone")}
                />
                <FieldError message={errors.phone?.message} />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor={`password-${user.id}`}>New password</Label>
              <Input
                id={`password-${user.id}`}
                type="password"
                autoComplete="new-password"
                placeholder="Leave blank to keep the current password"
                {...register("password")}
              />
              <p className="text-xs text-muted-foreground">
                Setting a password signs this user out of their other sessions.
              </p>
              <FieldError message={errors.password?.message} />
            </div>
          </section>

          <section className="space-y-4 border-t border-border pt-5">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Access
            </h3>

            {isSelf && (
              <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
                You cannot change your own role or account status.
              </p>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Role</Label>
                <Select
                  items={ROLE_OPTIONS}
                  value={role}
                  disabled={isSelf}
                  onValueChange={(value) => {
                    if (value) {
                      setValue("role", value as ManageUserFormValues["role"], {
                        shouldValidate: true,
                      });
                    }
                  }}
                >
                  <SelectTrigger className="h-9 w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ROLE_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldError message={errors.role?.message} />
              </div>

              <div className="flex items-start gap-2 sm:pt-7">
                <input
                  id={`active-${user.id}`}
                  type="checkbox"
                  className="mt-0.5 size-4 rounded border-input"
                  checked={isActive}
                  disabled={isSelf}
                  onChange={(event) =>
                    setValue("is_active", event.target.checked, {
                      shouldValidate: true,
                    })
                  }
                />
                <div>
                  <Label htmlFor={`active-${user.id}`}>Account active</Label>
                  <p className="text-xs text-muted-foreground">
                    Inactive users are signed out and cannot log in.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {showPatientFields && (
            <section className="space-y-4 border-t border-border pt-5">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Patient details
              </h3>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor={`dob-${user.id}`}>Date of birth</Label>
                  <Input
                    id={`dob-${user.id}`}
                    type="date"
                    {...register("date_of_birth")}
                  />
                  <FieldError message={errors.date_of_birth?.message} />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor={`address-${user.id}`}>Address</Label>
                  <Textarea
                    id={`address-${user.id}`}
                    rows={2}
                    placeholder="Optional"
                    {...register("address")}
                  />
                  <FieldError message={errors.address?.message} />
                </div>
              </div>
            </section>
          )}

          {showDoctorFields && (
            <section className="space-y-4 border-t border-border pt-5">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Doctor details
              </h3>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <Label>Specialization</Label>
                  <Select
                    items={(specializationsQuery.data ?? []).map((item) => ({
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
                      {(specializationsQuery.data ?? []).map((item) => (
                        <SelectItem key={item.id} value={item.id}>
                          {item.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldError message={errors.specialization_id?.message} />
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor={`license-${user.id}`}>
                    Medical license number
                  </Label>
                  <Input
                    id={`license-${user.id}`}
                    {...register("medical_license_number")}
                  />
                  <FieldError message={errors.medical_license_number?.message} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor={`qualification-${user.id}`}>
                    Qualification
                  </Label>
                  <Input
                    id={`qualification-${user.id}`}
                    placeholder="MBBS, MD"
                    {...register("qualification")}
                  />
                  <FieldError message={errors.qualification?.message} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor={`experience-${user.id}`}>
                    Experience (years)
                  </Label>
                  <Input
                    id={`experience-${user.id}`}
                    type="number"
                    min={0}
                    max={80}
                    {...register("experience_years")}
                  />
                  <FieldError message={errors.experience_years?.message} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor={`fee-${user.id}`}>Consultation fee</Label>
                  <Input
                    id={`fee-${user.id}`}
                    type="number"
                    min={0}
                    step="0.01"
                    {...register("consultation_fee")}
                  />
                  <FieldError message={errors.consultation_fee?.message} />
                </div>

                <div className="flex items-start gap-2 sm:col-span-2">
                  <input
                    id={`approved-${user.id}`}
                    type="checkbox"
                    className="mt-0.5 size-4 rounded border-input"
                    checked={isApproved}
                    onChange={(event) =>
                      setValue("is_approved", event.target.checked, {
                        shouldValidate: true,
                      })
                    }
                  />
                  <div>
                    <Label htmlFor={`approved-${user.id}`}>
                      Approved for booking
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      Approved doctors appear in public listings.
                    </p>
                  </div>
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor={`bio-${user.id}`}>Bio</Label>
                  <Textarea
                    id={`bio-${user.id}`}
                    rows={3}
                    placeholder="Short professional summary"
                    {...register("bio")}
                  />
                  <FieldError message={errors.bio?.message} />
                </div>
              </div>

              {hasDoctorProfile && (
                <p className="text-xs text-muted-foreground">
                  This user already has a doctor profile. Leave the
                  specialization and license blank to keep the current values.
                </p>
              )}
            </section>
          )}

          {(formError || updateMutation.isError) && (
            <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {formError ??
                (updateMutation.error instanceof ApiError
                  ? updateMutation.error.message
                  : "Could not update this user.")}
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
