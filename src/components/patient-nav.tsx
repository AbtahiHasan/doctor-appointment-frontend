"use client";

import {
  Bell,
  CalendarCheck,
  CalendarPlus,
  CalendarRange,
  Clock,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Stethoscope,
  User,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLogout } from "@/hooks/use-auth";
import { useUnreadNotificationCount } from "@/hooks/use-patient";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export interface SidebarUser {
  name: string;
  email: string;
  avatar_url?: string | null;
}

export function UserAvatar({ user }: { user: SidebarUser }) {
  if (user.avatar_url) {
    return (
      <span className="relative flex h-9 w-9 shrink-0 overflow-hidden rounded-full">
        <Image
          src={user.avatar_url}
          alt={user.name}
          fill
          sizes="36px"
          className="object-cover"
        />
      </span>
    );
  }
  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground">
      {initials(user.name)}
    </span>
  );
}

export interface NavSection {
  label: string;
  items: { href: string; label: string; icon: LucideIcon }[];
}

export const PATIENT_SECTIONS: NavSection[] = [
  {
    label: "Menu",
    items: [
      { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
      { href: "/dashboard/find-doctor", label: "Find a doctor", icon: Search },
      { href: "/dashboard/book", label: "Book appointment", icon: CalendarPlus },
      {
        href: "/dashboard/appointments",
        label: "My appointments",
        icon: CalendarCheck,
      },
      {
        href: "/dashboard/notifications",
        label: "Notifications",
        icon: Bell,
      },
    ],
  },
];

const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Overview",
  "/dashboard/find-doctor": "Find a doctor",
  "/dashboard/book": "Book appointment",
  "/dashboard/book/success": "Booking confirmed",
  "/dashboard/appointments": "My appointments",
  "/dashboard/notifications": "Notifications",
  "/dashboard/profile": "Profile",
};

function pageTitleFor(pathname: string, titles: Record<string, string>) {
  if (titles[pathname]) return titles[pathname];
  const match = Object.keys(titles)
    .filter((key) => key !== "/dashboard" && pathname.startsWith(`${key}/`))
    .sort((a, b) => b.length - a.length)[0];
  return match ? titles[match] : "Dashboard";
}

const PORTAL_ROOTS = ["/dashboard", "/doctor", "/admin"];

function isActivePath(pathname: string, href: string) {
  // Portal root routes must match exactly; otherwise "/doctor" would also
  // highlight Overview on "/doctor/appointments" and similar sub-pages.
  if (PORTAL_ROOTS.includes(href)) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function DashboardSidebarContent({
  sections,
  brandSubtitle = "Patient portal",
  homeHref = "/dashboard",
  onNavigate,
}: {
  sections: NavSection[];
  brandSubtitle?: string;
  homeHref?: string;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col">
      <Link
        href={homeHref}
        onClick={onNavigate}
        className="flex h-16 items-center gap-2.5 border-b border-border px-5"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Stethoscope size={18} />
        </span>
        <span className="leading-tight">
          <span className="block font-semibold">Doctor Appointment</span>
          <span className="block text-xs text-muted-foreground">
            {brandSubtitle}
          </span>
        </span>
      </Link>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {sections.map((section) => (
          <div key={section.label}>
            <p className="px-3 pb-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              {section.label}
            </p>
            <ul className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                const active = isActivePath(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      className={cn(
                        "flex items-center gap-3 rounded-md px-3 py-2 text-sm",
                        active
                          ? "bg-blue-50 font-medium text-blue-700"
                          : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                      )}
                    >
                      <Icon size={18} />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

    </div>
  );
}

export function PatientSidebarContent({
  onNavigate,
}: {
  onNavigate?: () => void;
}) {
  return (
    <DashboardSidebarContent
      sections={PATIENT_SECTIONS}
      brandSubtitle="Patient portal"
      onNavigate={onNavigate}
    />
  );
}

export function DashboardTopbar({
  user,
  sections,
  profileHref,
  pageTitles,
  brandSubtitle = "Patient portal",
  homeHref = "/dashboard",
  notificationHref,
}: {
  user: SidebarUser;
  sections: NavSection[];
  profileHref: string;
  pageTitles: Record<string, string>;
  brandSubtitle?: string;
  homeHref?: string;
  notificationHref?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const logout = useLogout();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const title = pageTitleFor(pathname, pageTitles);
  const unread = useUnreadNotificationCount(Boolean(notificationHref));
  const unreadCount = unread.data ?? 0;

  function handleLogout() {
    logout.mutate(undefined, {
      onSettled: () => {
        router.push("/");
        router.refresh();
      },
    });
  }

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-card">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
        <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
          <SheetTrigger
            render={
              <Button variant="ghost" size="icon" className="lg:hidden" />
            }
          >
            <Menu size={20} />
            <span className="sr-only">Open navigation</span>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 p-0">
            <SheetTitle className="sr-only">Navigation</SheetTitle>
            <DashboardSidebarContent
              sections={sections}
              brandSubtitle={brandSubtitle}
              homeHref={homeHref}
              onNavigate={() => setDrawerOpen(false)}
            />
          </SheetContent>
        </Sheet>

        <h1 className="min-w-0 truncate text-base font-semibold">{title}</h1>

        <div className="ml-auto flex items-center gap-1">
          {notificationHref && (
            <Link
              href={notificationHref}
              aria-label={
                unreadCount > 0
                  ? `Notifications, ${unreadCount} unread`
                  : "Notifications"
              }
              className="relative inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <Bell className="size-[18px]" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] leading-4 font-semibold text-primary-foreground">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </Link>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <button
                  type="button"
                  aria-label="Account menu"
                  className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                />
              }
            >
              <UserAvatar user={user} />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuGroup>
                <DropdownMenuLabel className="px-2 py-1.5">
                  <span className="block truncate text-sm font-medium text-foreground">
                    {user.name}
                  </span>
                  <span className="block truncate text-xs font-normal text-muted-foreground">
                    {user.email}
                  </span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem render={<Link href={profileHref} />}>
                  <User size={16} />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={handleLogout}
                  disabled={logout.isPending}
                >
                  <LogOut size={16} />
                  {logout.isPending ? "Logging out…" : "Logout"}
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}

export function PatientTopbar({ user }: { user: SidebarUser }) {
  return (
    <DashboardTopbar
      user={user}
      sections={PATIENT_SECTIONS}
      profileHref="/dashboard/profile"
      pageTitles={PAGE_TITLES}
      brandSubtitle="Patient portal"
      notificationHref="/dashboard/notifications"
    />
  );
}

const BOTTOM_NAV_ITEMS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/dashboard/find-doctor", label: "Find", icon: Search },
  { href: "/dashboard/appointments", label: "Visits", icon: CalendarCheck },
  { href: "/dashboard/profile", label: "Profile", icon: User },
];

export function PatientBottomNav() {
  const pathname = usePathname();
  const unread = useUnreadNotificationCount();
  const unreadCount = unread.data ?? 0;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
      <ul className="mx-auto flex max-w-md items-stretch">
        {BOTTOM_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActivePath(pathname, item.href);
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                className={cn(
                  "relative flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium transition-colors",
                  active ? "text-primary" : "text-muted-foreground",
                )}
              >
                <Icon className="size-5" />
                {item.label}
                {active && (
                  <span className="absolute inset-x-6 top-0 h-0.5 rounded-full bg-primary" />
                )}
              </Link>
            </li>
          );
        })}
        <li className="flex-1">
          <Link
            href="/dashboard/notifications"
            className={cn(
              "relative flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium transition-colors",
              isActivePath(pathname, "/dashboard/notifications")
                ? "text-primary"
                : "text-muted-foreground",
            )}
          >
            <span className="relative">
              <Bell className="size-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-2 flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] leading-4 font-semibold text-primary-foreground">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </span>
            Alerts
          </Link>
        </li>
      </ul>
    </nav>
  );
}

export const DOCTOR_SECTIONS: NavSection[] = [
  {
    label: "Menu",
    items: [
      { href: "/doctor", label: "Overview", icon: LayoutDashboard },
      { href: "/doctor/appointments", label: "Appointments", icon: CalendarCheck },
      { href: "/doctor/availability", label: "Availability", icon: Clock },
      { href: "/doctor/slots", label: "Slots", icon: CalendarRange },
    ],
  },
];

const DOCTOR_PAGE_TITLES: Record<string, string> = {
  "/doctor": "Overview",
  "/doctor/appointments": "Appointments",
  "/doctor/availability": "Availability",
  "/doctor/slots": "Slots",
  "/doctor/profile": "Profile",
};

export function DoctorSidebarContent({
  onNavigate,
}: {
  onNavigate?: () => void;
}) {
  return (
    <DashboardSidebarContent
      sections={DOCTOR_SECTIONS}
      brandSubtitle="Doctor portal"
      homeHref="/doctor"
      onNavigate={onNavigate}
    />
  );
}

export function DoctorTopbar({ user }: { user: SidebarUser }) {
  return (
    <DashboardTopbar
      user={user}
      sections={DOCTOR_SECTIONS}
      profileHref="/doctor/profile"
      pageTitles={DOCTOR_PAGE_TITLES}
      brandSubtitle="Doctor portal"
      homeHref="/doctor"
    />
  );
}
