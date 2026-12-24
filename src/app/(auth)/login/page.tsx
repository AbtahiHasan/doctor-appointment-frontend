"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useForm } from "react-hook-form";
import { ArrowRight, LockKeyhole } from "lucide-react";
import { GoogleSignInButton } from "@/components/google-sign-in-button";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/password-input";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useLogin } from "@/hooks/use-auth";
import { ApiError, getRoleHomePath } from "@/lib/api";
import { loginSchema, type LoginInput } from "@/lib/schemas/auth";

function safeNext(value: string | null): string | null {
  if (!value) return null;
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-sm text-destructive">{message}</p>;
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNext(searchParams.get("next"));
  const login = useLogin();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = (data: LoginInput) => {
    login.mutate(data, {
      onSuccess: (user) => {
        router.push(next ?? getRoleHomePath(user.role));
        router.refresh();
      },
    });
  };

  const serverError =
    login.error instanceof ApiError ? login.error.message : null;

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-2xl font-bold tracking-tight">Welcome back</h1>
        <p className="text-sm text-muted-foreground">
          Log in to manage your appointments.
        </p>
      </div>

      {next?.startsWith("/dashboard") && (
        <p className="flex items-center gap-2 rounded-xl bg-blue-50 px-3.5 py-2.5 text-sm text-blue-800">
          <LockKeyhole className="size-4 shrink-0" />
          Log in to continue your booking.
        </p>
      )}

      {serverError && (
        <p className="rounded-xl bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive">
          {serverError}
        </p>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className="h-10"
            {...register("email")}
          />
          <FieldError message={errors.email?.message} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <PasswordInput
            id="password"
            autoComplete="current-password"
            className="h-10"
            {...register("password")}
          />
          <FieldError message={errors.password?.message} />
        </div>
        <Button
          type="submit"
          className="h-10 w-full"
          disabled={login.isPending}
        >
          {login.isPending ? "Logging in…" : "Log in"}
          {!login.isPending && <ArrowRight className="size-4" />}
        </Button>
      </form>

      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        or continue with
        <span className="h-px flex-1 bg-border" />
      </div>

      <GoogleSignInButton next={next} />

      <p className="text-center text-sm text-muted-foreground">
        No account yet?{" "}
        <Link
          href={next ? `/register?next=${encodeURIComponent(next)}` : "/register"}
          className="font-medium text-primary hover:underline"
        >
          Create one
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
