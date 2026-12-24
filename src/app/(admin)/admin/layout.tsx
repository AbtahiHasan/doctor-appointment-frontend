import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { AdminSidebarContent, AdminTopbar } from "@/components/admin-nav";
import { getCurrentPath, getMeServer, loginHref } from "@/lib/server-auth";

// Auth-gated area: depends on request cookies, so render per-request.
export const instant = false;

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await getMeServer();
  if (!user) {
    redirect(loginHref(await getCurrentPath()));
  }
  if (user.role !== "ADMIN") {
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
        <AdminSidebarContent />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <AdminTopbar user={sidebarUser} />
        <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
