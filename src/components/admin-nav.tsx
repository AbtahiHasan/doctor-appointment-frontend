"use client";

import {
  CalendarCheck,
  LayoutDashboard,
  Stethoscope,
  Tags,
  UserCog,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import {
  DashboardSidebarContent,
  DashboardTopbar,
  type NavSection,
  type SidebarUser,
} from "@/components/patient-nav";

export const ADMIN_SECTIONS: NavSection[] = [
  {
    label: "Manage",
    items: [
      { href: "/admin", label: "Overview", icon: LayoutDashboard },
      { href: "/admin/doctors", label: "Doctors", icon: Stethoscope },
      { href: "/admin/appointments", label: "Appointments", icon: CalendarCheck },
      { href: "/admin/payments", label: "Payments", icon: Wallet },
      { href: "/admin/patients", label: "Patients", icon: Users },
      { href: "/admin/users", label: "Users", icon: UserCog },
      { href: "/admin/specializations", label: "Specializations", icon: Tags },
    ] satisfies { href: string; label: string; icon: LucideIcon }[],
  },
];

const ADMIN_PAGE_TITLES: Record<string, string> = {
  "/admin": "Overview",
  "/admin/doctors": "Doctors",
  "/admin/appointments": "Appointments",
  "/admin/payments": "Payments",
  "/admin/patients": "Patients",
  "/admin/users": "Users",
  "/admin/specializations": "Specializations",
  "/admin/profile": "Profile",
};

export function AdminSidebarContent({
  onNavigate,
}: {
  onNavigate?: () => void;
}) {
  return (
    <DashboardSidebarContent
      sections={ADMIN_SECTIONS}
      brandSubtitle="Admin console"
      homeHref="/admin"
      onNavigate={onNavigate}
    />
  );
}

export function AdminTopbar({ user }: { user: SidebarUser }) {
  return (
    <DashboardTopbar
      user={user}
      sections={ADMIN_SECTIONS}
      profileHref="/admin/profile"
      pageTitles={ADMIN_PAGE_TITLES}
      brandSubtitle="Admin console"
      homeHref="/admin"
    />
  );
}
