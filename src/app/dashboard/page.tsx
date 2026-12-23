import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LogoutButton } from "@/components/logout-button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { API_URL, type UserProfile } from "@/lib/api";

async function getMe(): Promise<UserProfile | null> {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore
    .getAll()
    .map((c) => `${c.name}=${c.value}`)
    .join("; ");
  if (!cookieHeader) return null;

  try {
    const res = await fetch(`${API_URL}/auth/me`, {
      headers: { Cookie: cookieHeader },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const body = (await res.json()) as { data: UserProfile };
    return body.data;
  } catch {
    return null;
  }
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<main className="px-6 py-16 text-center">Loading…</main>}>
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  const user = await getMe();
  if (!user) {
    redirect("/login");
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-6 py-16">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Dashboard</CardTitle>
          <CardDescription>
            You are signed in as {user.email} ({user.role}).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <dl className="space-y-1 text-sm">
            <div className="flex gap-2">
              <dt className="font-medium">Name:</dt>
              <dd>{user.name}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="font-medium">Email:</dt>
              <dd>{user.email}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="font-medium">Role:</dt>
              <dd>{user.role}</dd>
            </div>
          </dl>
          <LogoutButton />
        </CardContent>
      </Card>
    </main>
  );
}
