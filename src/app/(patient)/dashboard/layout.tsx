"use client";

import type { ReactNode } from "react";
import {
  PatientBottomNav,
  PatientSidebarContent,
  PatientTopbar,
} from "@/components/patient-nav";
import { useRoleGuard } from "@/hooks/use-role-guard";

export default function PatientLayout({ children }: { children: ReactNode }) {
  const { user, ready } = useRoleGuard("PATIENT");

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
        <PatientSidebarContent />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <PatientTopbar user={sidebarUser} />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-24 sm:px-6 sm:pt-8 lg:pb-10">
          {children}
        </main>
      </div>
      <PatientBottomNav />
    </div>
  );
}
