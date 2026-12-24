"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { AccountForm } from "@/components/account-form";
import { AdminPageHeader } from "@/components/admin/page-header";
import { PasswordInput } from "@/components/password-input";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useMe } from "@/hooks/use-auth";
import { useChangePassword } from "@/hooks/use-patient";
import { ApiError } from "@/lib/api";
import {
  changePasswordSchema,
  type ChangePasswordInput,
} from "@/lib/schemas/profile";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-sm text-destructive">{message}</p>;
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

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Change password</CardTitle>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={handleSubmit((data) =>
            changeMutation.mutate(
              {
                current_password: data.current_password,
                new_password: data.new_password,
              },
              { onSuccess: () => reset() },
            ),
          )}
          noValidate
          className="space-y-4"
        >
          {changeMutation.isError && (
            <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {changeMutation.error instanceof ApiError
                ? changeMutation.error.message
                : "Could not change password."}
            </p>
          )}
          {changeMutation.isSuccess && (
            <p className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">
              Password changed. Other sessions have been signed out.
            </p>
          )}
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

export default function AdminProfilePage() {
  const meQuery = useMe();
  const user = meQuery.data;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Your account"
        title="Profile"
        description="Update your administrator details and keep your sign-in secure."
      />

      {meQuery.isPending ? (
        <p className="text-sm text-muted-foreground">Loading profile…</p>
      ) : meQuery.isError || !user ? (
        <p className="text-sm text-destructive">
          Could not load your profile. Please refresh the page.
        </p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr] lg:items-start">
          <aside className="space-y-4 lg:sticky lg:top-24">
            <div className="rounded-2xl bg-card p-5 ring-1 ring-foreground/8">
              <div className="flex items-center gap-4">
                <Avatar
                  name={user.name}
                  src={user.avatar_url}
                  size="xl"
                  ring
                />
                <div className="min-w-0">
                  <p className="truncate text-lg font-semibold tracking-tight">
                    {user.name}
                  </p>
                  <p className="truncate text-sm text-muted-foreground">
                    {user.email}
                  </p>
                  <Badge
                    variant="secondary"
                    className="mt-1.5 bg-purple-50 text-purple-700"
                  >
                    Administrator
                  </Badge>
                </div>
              </div>
              <dl className="mt-5 space-y-3 border-t border-border pt-4 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Phone</dt>
                  <dd className="text-right font-medium">
                    {user.phone || "Not added"}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Account status</dt>
                  <dd className="text-right font-medium">
                    {user.is_active ? "Active" : "Inactive"}
                  </dd>
                </div>
              </dl>
            </div>
          </aside>

          <div className="space-y-6">
            <AccountForm user={user} />
            <ChangePasswordForm />
          </div>
        </div>
      )}
    </div>
  );
}
