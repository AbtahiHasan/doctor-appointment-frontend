"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { AccountForm } from "@/components/account-form";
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
import { Textarea } from "@/components/ui/textarea";
import {
  useMyDoctorProfile,
  useUpdateDoctorProfile,
} from "@/hooks/use-doctor";
import { useSpecializations } from "@/hooks/use-patient";
import { ApiError } from "@/lib/api";
import {
  doctorProfileSchema,
  type DoctorProfileFormValues,
  type DoctorProfileInput,
} from "@/lib/schemas/doctor";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-sm text-destructive">{message}</p>;
}

export default function DoctorProfilePage() {
  const profileQuery = useMyDoctorProfile();
  const updateMutation = useUpdateDoctorProfile();
  const specializationsQuery = useSpecializations();
  const {
    register,
    handleSubmit,
    setValue,
    control,
    reset,
    formState: { errors },
  } = useForm<DoctorProfileFormValues, unknown, DoctorProfileInput>({
    resolver: zodResolver(doctorProfileSchema),
  });

  const profile = profileQuery.data;
  const specializationId = useWatch({ control, name: "specialization_id" });

  useEffect(() => {
    if (profile) {
      reset({
        specialization_id: profile.specialization_id,
        qualification: profile.qualification ?? "",
        experience_years: profile.experience_years ?? undefined,
        bio: profile.bio ?? "",
        consultation_fee:
          profile.consultation_fee !== null &&
          profile.consultation_fee !== undefined
            ? Number(profile.consultation_fee)
            : undefined,
      });
    }
  }, [profile, reset]);

  const onSubmit = (data: DoctorProfileInput) => {
    updateMutation.mutate(data);
  };

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Profile</h1>
        <p className="text-sm text-muted-foreground">
          Your account and doctor details shown to patients.
        </p>
      </div>

      {profileQuery.isPending ? (
        <p className="text-sm text-muted-foreground">Loading profile…</p>
      ) : profileQuery.isError || !profile ? (
        <p className="text-sm text-destructive">
          Could not load your profile. Please refresh the page.
        </p>
      ) : (
        <>
          <AccountForm user={profile.user} />

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Doctor details</CardTitle>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="space-y-4"
              >
                {updateMutation.isError && (
                  <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
                    {updateMutation.error instanceof ApiError
                      ? updateMutation.error.message
                      : "Could not update profile."}
                  </p>
                )}
                {updateMutation.isSuccess && (
                  <p className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">
                    Doctor details updated.
                  </p>
                )}

                <div className="space-y-2">
                  <Label>Specialization</Label>
                  <Select
                    items={(specializationsQuery.data ?? []).map((spec) => ({
                      value: spec.id,
                      label: spec.name,
                    }))}
                    value={specializationId}
                    onValueChange={(v) => {
                      if (v) {
                        setValue("specialization_id", v, {
                          shouldValidate: true,
                        });
                      }
                    }}
                    disabled={specializationsQuery.isPending}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select a specialization">
                        {(value) =>
                          value
                            ? ((specializationsQuery.data ?? []).find(
                                (spec) => spec.id === value,
                              )?.name ?? "Select a specialization")
                            : undefined
                        }
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {(specializationsQuery.data ?? []).map((spec) => (
                        <SelectItem key={spec.id} value={spec.id}>
                          {spec.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldError message={errors.specialization_id?.message} />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="qualification">Qualification</Label>
                    <Input
                      id="qualification"
                      placeholder="MBBS, MD"
                      {...register("qualification")}
                    />
                    <FieldError message={errors.qualification?.message} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="experience_years">
                      Experience (years)
                    </Label>
                    <Input
                      id="experience_years"
                      type="number"
                      min={0}
                      {...register("experience_years", {
                        setValueAs: (v) => (v === "" ? undefined : Number(v)),
                      })}
                    />
                    <FieldError message={errors.experience_years?.message} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="consultation_fee">
                    Consultation fee (BDT)
                  </Label>
                  <Input
                    id="consultation_fee"
                    type="number"
                    min={1}
                    step="0.01"
                    {...register("consultation_fee", {
                      setValueAs: (v) => (v === "" ? undefined : Number(v)),
                    })}
                  />
                  <FieldError message={errors.consultation_fee?.message} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea
                    id="bio"
                    rows={4}
                    placeholder="Briefly introduce yourself to patients."
                    {...register("bio")}
                  />
                  <FieldError message={errors.bio?.message} />
                </div>

                <p className="text-xs text-muted-foreground">
                  Medical license: {profile.medical_license_number} ·{" "}
                  {profile.is_approved
                    ? "Approved — visible to patients"
                    : "Pending approval — not visible to patients"}
                </p>

                <Button type="submit" disabled={updateMutation.isPending}>
                  {updateMutation.isPending ? "Saving…" : "Save changes"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
