"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import { useRef, useState } from "react";
import { Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUpdateAccount } from "@/hooks/use-patient";
import { ApiError } from "@/lib/api";
import {
  updateAccountSchema,
  type UpdateAccountInput,
} from "@/lib/schemas/profile";

export interface AccountUser {
  name: string;
  email: string;
  phone?: string | null;
  avatar_url?: string | null;
}

const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

export function AccountForm({ user }: { user: AccountUser }) {
  const updateMutation = useUpdateAccount();
  const [avatarUrl, setAvatarUrl] = useState<string | null>(
    user.avatar_url ?? null,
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
      name: user.name,
      email: user.email,
      phone: user.phone ?? "",
      avatar_url: user.avatar_url,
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
          {updateMutation.isError && (
            <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {updateMutation.error instanceof ApiError
                ? updateMutation.error.message
                : "Could not update account."}
            </p>
          )}
          {updateMutation.isSuccess && (
            <p className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">
              Account updated.
            </p>
          )}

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
                {user.name.charAt(0).toUpperCase()}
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
                    size="icon"
                    aria-label="Remove photo"
                    title="Remove photo"
                    onClick={() => setAvatarUrl(null)}
                  >
                    <Trash2 className="size-4 text-muted-foreground" />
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
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              {...register("email")}
            />
            {errors.email && (
              <p className="text-sm text-destructive">{errors.email.message}</p>
            )}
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
            {errors.phone && (
              <p className="text-sm text-destructive">{errors.phone.message}</p>
            )}
          </div>
          <Button type="submit" disabled={updateMutation.isPending || uploading}>
            {updateMutation.isPending ? "Saving…" : "Save changes"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
