import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import {
  PatientSidebarContent,
  PatientTopbar,
} from "@/components/patient-nav";
import { getMeServer } from "@/lib/server-auth";

// Auth-gated area: depends on request cookies, so render per-request.
export const instant = false;

export default async function PatientLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await getMeServer();
  if (!user) {
    redirect("/login");
  }
  if (user.role !== "PATIENT") {
    redirect("/");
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
        <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
