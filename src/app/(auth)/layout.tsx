import type { ReactNode } from "react";
import Link from "next/link";
import { CalendarCheck, CheckCircle2, ShieldCheck, Stethoscope } from "lucide-react";

const POINTS = [
  "Verified specialists across every major field",
  "Real availability — pick a slot, not a callback",
  "Track confirmations, cancellations, and history",
];

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-full flex-1 flex-col lg:grid lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel */}
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-blue-700 via-blue-600 to-teal-600 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -right-16 size-80 rounded-full bg-white/10 blur-2xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 -left-16 size-80 rounded-full bg-black/10 blur-2xl"
        />

        <Link href="/" className="relative flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25">
            <Stethoscope size={20} />
          </span>
          <span className="leading-tight">
            <span className="block font-semibold">Doctor Appointment</span>
            <span className="block text-xs text-white/70">
              Care, booked in minutes
            </span>
          </span>
        </Link>

        <div className="relative max-w-md space-y-6">
          <h2 className="text-3xl leading-tight font-bold tracking-tight">
            Your next appointment is closer than you think.
          </h2>
          <ul className="space-y-3">
            {POINTS.map((point) => (
              <li key={point} className="flex items-start gap-2.5 text-sm text-white/90">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-300" />
                {point}
              </li>
            ))}
          </ul>
          <div className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/20 backdrop-blur">
            <p className="flex items-center gap-2 text-sm font-medium">
              <ShieldCheck className="size-4" />
              Privacy first
            </p>
            <p className="mt-1 text-sm text-white/80">
              Your health details are visible only to you and your doctor.
            </p>
          </div>
        </div>

        <div className="relative flex items-center gap-2 text-sm text-white/75">
          <CalendarCheck className="size-4" />
          Open daily · 9:00 AM – 9:00 PM
        </div>
      </aside>

      {/* Form panel */}
      <main className="flex flex-1 flex-col">
        <div className="flex items-center justify-between border-b border-border px-5 py-4 lg:hidden">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Stethoscope size={16} />
            </span>
            <span className="text-sm font-semibold">Doctor Appointment</span>
          </Link>
          <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
            Back home
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
          <div className="w-full max-w-sm">{children}</div>
        </div>
      </main>
    </div>
  );
}
