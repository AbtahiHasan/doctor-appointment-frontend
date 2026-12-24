"use client";

import type { ReactNode } from "react";
import {
  DoctorSidebarContent,
  DoctorTopbar,
} from "@/components/patient-nav";
import { useRoleGuard } from "@/hooks/use-role-guard";

export default function DoctorLayout({ children }: { children: ReactNode }) {
  const { user, ready } = useRoleGuard("DOCTOR");

  if (!ready || !user) {
    return (
      <div className="flex flex-1 items-center justify-center p-8">
        <span className="text-sm text-muted-foreground">Loading…</span>
      </div>
    );
  }

  const sidebarUser = {
    name: user.name,
    email: user.email,
    avatar_url: user.avatar_url,
  };

  return (
    <div className="flex flex-1">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-border bg-card lg:flex lg:flex-col">
        <DoctorSidebarContent />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <DoctorTopbar user={sidebarUser} />
        <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
