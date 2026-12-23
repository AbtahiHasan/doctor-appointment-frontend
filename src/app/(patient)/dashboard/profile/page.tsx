"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { PasswordInput } from "@/components/password-input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  useChangePassword,
  usePatientProfile,
  useUpdateAccount,
  useUpdatePatientProfile,
} from "@/hooks/use-patient";
import { ApiError, type PatientProfile } from "@/lib/api";
import {
  patientProfileSchema,
  type PatientProfileInput,
} from "@/lib/schemas/booking";
import {
  changePasswordSchema,
  updateAccountSchema,
  type ChangePasswordInput,
  type UpdateAccountInput,
} from "@/lib/schemas/profile";

const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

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

function AccountForm({ profile }: { profile: PatientProfile }) {
  const updateMutation = useUpdateAccount();
  const [avatarUrl, setAvatarUrl] = useState<string | null>(
    profile.user.avatar_url,
  );
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UpdateAccountInput>({
    resolver: zodResolver(updateAccountSchema),
    defaultValues: {
      name: profile.user.name,
      email: profile.user.email,
      phone: profile.user.phone ?? "",
      avatar_url: profile.user.avatar_url,
    },
  });

  async function handleAvatarFile(file: File | undefined) {
    if (!file) return;
    setUploadError(null);

    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
    if (!apiKey) {
      setUploadError("Image upload is not configured yet.");
      return;
    }
    if (!file.type.startsWith("image/")) {
      setUploadError("Please choose an image file.");
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setUploadError("Image must be 5 MB or smaller.");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await fetch(
        `https://api.imgbb.com/1/upload?key=${apiKey}`,
        { method: "POST", body: formData },
      );
      const body = (await res.json().catch(() => null)) as {
        success?: boolean;
        data?: { url?: string };
        error?: { message?: string };
      } | null;
      if (!res.ok || !body?.success || !body.data?.url) {
        throw new Error(body?.error?.message ?? "Upload failed");
      }
      setAvatarUrl(body.data.url);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Image upload failed.",
      );
    } finally {
      setUploading(false);
    }
  }

  const onSubmit = (data: UpdateAccountInput) => {
    updateMutation.mutate({ ...data, avatar_url: avatarUrl });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Account</CardTitle>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-4"
        >
          <MutationMessages
            isError={updateMutation.isError}
            error={updateMutation.error}
            isSuccess={updateMutation.isSuccess}
            successText="Account updated."
            fallbackError="Could not update account."
          />

          <div className="flex items-center gap-4">
            {avatarUrl ? (
              <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full">
                <Image
                  src={avatarUrl}
                  alt="Profile avatar"
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </span>
            ) : (
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-medium text-primary-foreground">
                {profile.user.name.charAt(0).toUpperCase()}
              </span>
            )}
            <div className="space-y-2">
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {uploading ? "Uploading…" : "Upload photo"}
                </Button>
                {avatarUrl && (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setAvatarUrl(null)}
                  >
                    Remove
                  </Button>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  void handleAvatarFile(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
              <p className="text-xs text-muted-foreground">
                PNG or JPG, up to 5 MB. Saved when you click “Save changes”.
              </p>
              {uploadError && (
                <p className="text-sm text-destructive">{uploadError}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" autoComplete="name" {...register("name")} />
            <FieldError message={errors.name?.message} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              {...register("email")}
            />
            <FieldError message={errors.email?.message} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone</Label>
            <Input
              id="phone"
              type="tel"
              autoComplete="tel"
              placeholder="01XXXXXXXXX"
              {...register("phone")}
            />
            <FieldError message={errors.phone?.message} />
          </div>
          <Button type="submit" disabled={updateMutation.isPending || uploading}>
            {updateMutation.isPending ? "Saving…" : "Save changes"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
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
    <div className="max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Profile</h1>
        <p className="text-sm text-muted-foreground">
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
        <div className="space-y-6">
          <AccountForm profile={profile} />
          <PatientDetailsForm profile={profile} />
          <ChangePasswordForm />
        </div>
      )}
    </div>
  );
}
