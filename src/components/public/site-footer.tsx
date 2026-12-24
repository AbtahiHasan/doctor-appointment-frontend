import Link from "next/link";
import { HeartPulse, Mail, MapPin, Phone, Stethoscope } from "lucide-react";

const QUICK_LINKS = [
  { href: "/doctors", label: "Find a doctor" },
  { href: "/specializations", label: "Browse specialties" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/about", label: "About us" },
];

const PATIENT_LINKS = [
  { href: "/register", label: "Create an account" },
  { href: "/login", label: "Log in" },
  { href: "/dashboard", label: "Patient dashboard" },
  { href: "/dashboard/appointments", label: "My appointments" },
];

function FooterHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="font-mono text-[10px] font-medium tracking-[0.18em] text-[#8A8172] uppercase">
      {children}
    </h3>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-[#E3DDD0] bg-[#FAF8F2]">
      <div className="page-container grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center bg-[#10151D] text-[#FAF8F2]">
              <Stethoscope size={17} />
            </span>
            <span className="font-display text-lg font-semibold tracking-tight text-[#10151D]">
              Doctor Appointment
            </span>
          </Link>
          <p className="max-w-xs text-sm leading-relaxed text-[#5B6472]">
            Book verified doctors online, choose a time that works for you, and
            manage every appointment in one place.
          </p>
          <p className="flex items-center gap-2 text-xs text-[#8A8172]">
            <HeartPulse className="size-4 text-[#0F766E]" />
            Trusted care for every family
          </p>
        </div>

        <div>
          <FooterHeading>Explore</FooterHeading>
          <ul className="mt-4 space-y-2.5 text-sm text-[#5B6472]">
            {QUICK_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="underline-offset-4 transition-colors hover:text-[#10151D] hover:underline"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <FooterHeading>For patients</FooterHeading>
          <ul className="mt-4 space-y-2.5 text-sm text-[#5B6472]">
            {PATIENT_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="underline-offset-4 transition-colors hover:text-[#10151D] hover:underline"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <FooterHeading>Contact</FooterHeading>
          <ul className="mt-4 space-y-3 text-sm text-[#5B6472]">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-[#0F766E]" />
              <span>House 12, Road 5, Dhanmondi, Dhaka 1205</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="size-4 shrink-0 text-[#0F766E]" />
              <span>+880 1700 000000</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="size-4 shrink-0 text-[#0F766E]" />
              <span>care@doctorappointment.local</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#E3DDD0]">
        <div className="page-container flex flex-col items-center justify-between gap-2 py-5 font-mono text-[10px] tracking-[0.08em] text-[#8A8172] uppercase sm:flex-row">
          <p>© 2026 Doctor Appointment. All rights reserved.</p>
          <p>Open daily · 9:00 AM – 9:00 PM</p>
        </div>
      </div>
    </footer>
  );
}
