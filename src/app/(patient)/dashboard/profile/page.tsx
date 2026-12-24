"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { AccountForm } from "@/components/account-form";
import { PasswordInput } from "@/components/password-input";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  useChangePassword,
  usePatientProfile,
  useUpdatePatientProfile,
} from "@/hooks/use-patient";
import { ApiError, type PatientProfile } from "@/lib/api";
import {
  patientProfileSchema,
  type PatientProfileInput,
} from "@/lib/schemas/booking";
import {
  changePasswordSchema,
  type ChangePasswordInput,
} from "@/lib/schemas/profile";

function MutationMessages({
  isError,
  error,
  isSuccess,
  successText,
  fallbackError,
}: {
  isError: boolean;
  error: unknown;
  isSuccess: boolean;
  successText: string;
  fallbackError: string;
}) {
  return (
    <>
      {isError && (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error instanceof ApiError ? error.message : fallbackError}
        </p>
      )}
      {isSuccess && (
        <p className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">
          {successText}
        </p>
      )}
    </>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-sm text-destructive">{message}</p>;
}

function PatientDetailsForm({ profile }: { profile: PatientProfile }) {
  const updateMutation = useUpdatePatientProfile();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PatientProfileInput>({
    resolver: zodResolver(patientProfileSchema),
    defaultValues: {
      date_of_birth: profile.date_of_birth?.slice(0, 10) ?? "",
      address: profile.address ?? "",
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Patient details</CardTitle>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={handleSubmit((data) => updateMutation.mutate(data))}
          noValidate
          className="space-y-4"
        >
          <MutationMessages
            isError={updateMutation.isError}
            error={updateMutation.error}
            isSuccess={updateMutation.isSuccess}
            successText="Patient details updated."
            fallbackError="Could not update patient details."
          />
          <div className="space-y-2">
            <Label htmlFor="date_of_birth">Date of birth</Label>
            <Input
              id="date_of_birth"
              type="date"
              {...register("date_of_birth")}
            />
            <FieldError message={errors.date_of_birth?.message} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="address">Address</Label>
            <Input id="address" {...register("address")} />
            <FieldError message={errors.address?.message} />
          </div>
          <Button type="submit" disabled={updateMutation.isPending}>
            {updateMutation.isPending ? "Saving…" : "Save changes"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function ChangePasswordForm() {
  const changeMutation = useChangePassword();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
  });

  const onSubmit = (data: ChangePasswordInput) => {
    changeMutation.mutate(
      {
        current_password: data.current_password,
        new_password: data.new_password,
      },
      { onSuccess: () => reset() },
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Change password</CardTitle>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-4"
        >
          <MutationMessages
            isError={changeMutation.isError}
            error={changeMutation.error}
            isSuccess={changeMutation.isSuccess}
            successText="Password changed. Other sessions have been signed out."
            fallbackError="Could not change password."
          />
          <div className="space-y-2">
            <Label htmlFor="current_password">Current password</Label>
            <PasswordInput
              id="current_password"
              autoComplete="current-password"
              {...register("current_password")}
            />
            <FieldError message={errors.current_password?.message} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="new_password">New password</Label>
            <PasswordInput
              id="new_password"
              autoComplete="new-password"
              {...register("new_password")}
            />
            <FieldError message={errors.new_password?.message} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm_password">Confirm new password</Label>
            <PasswordInput
              id="confirm_password"
              autoComplete="new-password"
              {...register("confirm_password")}
            />
            <FieldError message={errors.confirm_password?.message} />
          </div>
          <Button type="submit" disabled={changeMutation.isPending}>
            {changeMutation.isPending ? "Changing…" : "Change password"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

export default function PatientProfilePage() {
  const profileQuery = usePatientProfile();
  const profile = profileQuery.data;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-primary">Your account</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
          Profile
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Update your account, patient details, and password.
        </p>
      </div>

      {profileQuery.isPending ? (
        <p className="text-sm text-muted-foreground">Loading profile…</p>
      ) : profileQuery.isError || !profile ? (
        <p className="text-sm text-destructive">
          Could not load your profile. Please refresh the page.
        </p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr] lg:items-start">
          <aside className="space-y-4 lg:sticky lg:top-24">
            <div className="rounded-2xl bg-card p-5 ring-1 ring-foreground/8">
              <div className="flex items-center gap-4">
                <Avatar
                  name={profile.user.name}
                  src={profile.user.avatar_url}
                  size="xl"
                  ring
                />
                <div className="min-w-0">
                  <p className="truncate text-lg font-semibold tracking-tight">
                    {profile.user.name}
                  </p>
                  <p className="truncate text-sm text-muted-foreground">
                    {profile.user.email}
                  </p>
                  <Badge
                    variant="secondary"
                    className="mt-1.5 bg-blue-50 text-blue-700"
                  >
                    Patient
                  </Badge>
                </div>
              </div>
              <dl className="mt-5 space-y-3 border-t border-border pt-4 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Phone</dt>
                  <dd className="text-right font-medium">
                    {profile.user.phone || "Not added"}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Date of birth</dt>
                  <dd className="text-right font-medium">
                    {profile.date_of_birth
                      ? profile.date_of_birth.slice(0, 10)
                      : "Not added"}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Address</dt>
                  <dd className="max-w-[60%] text-right font-medium">
                    {profile.address || "Not added"}
                  </dd>
                </div>
              </dl>
            </div>
            <div className="rounded-2xl bg-blue-50 p-4 text-sm text-blue-800">
              Your profile details are only used for bookings and are never shown
              on public doctor pages.
            </div>
          </aside>

          <div className="space-y-6">
            <AccountForm user={profile.user} />
            <PatientDetailsForm profile={profile} />
            <ChangePasswordForm />
          </div>
        </div>
      )}
    </div>
  );
}
