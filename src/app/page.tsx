import Link from "next/link";
import { Suspense } from "react";
import { buttonVariants } from "@/components/ui/button";
import { API_URL } from "@/lib/api";
import { cn } from "@/lib/utils";

async function getBackendStatus(): Promise<boolean> {
  try {
    const origin = API_URL.replace(/\/api\/?$/, "");
    const res = await fetch(`${origin}/health`, { cache: "no-store" });
    return res.ok;
  } catch {
    return false;
  }
}

async function BackendStatus() {
  const backendOnline = await getBackendStatus();
  return (
    <span className={backendOnline ? "text-green-600" : "text-red-600"}>
      {backendOnline ? "online" : "offline"}
    </span>
  );
}

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-8 px-6 py-16 text-center">
      <div className="space-y-3">
        <h1 className="text-4xl font-bold tracking-tight">
          Doctor Appointment
        </h1>
        <p className="text-muted-foreground">
          Find a specialist, pick a time slot, and book your visit online.
        </p>
      </div>

      <p className="text-sm text-muted-foreground">
        Backend:{" "}
        <Suspense fallback={<span>checking…</span>}>
          <BackendStatus />
        </Suspense>
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link href="/register" className={cn(buttonVariants())}>
          Create account
        </Link>
        <Link
          href="/login"
          className={cn(buttonVariants({ variant: "outline" }))}
        >
          Log in
        </Link>
        <Link
          href="/dashboard"
          className={cn(buttonVariants({ variant: "ghost" }))}
        >
          Dashboard
        </Link>
      </div>
    </main>
  );
}
