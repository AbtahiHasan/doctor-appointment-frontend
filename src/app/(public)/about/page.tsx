import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Target,
  Users,
} from "lucide-react";
import { PageMasthead } from "@/components/public/page-masthead";
import { StatsStrip } from "@/components/public/stats-strip";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "About",
  description:
    "Doctor Appointment makes it simple to find verified specialists and book care online.",
};

const VALUES = [
  {
    icon: ShieldCheck,
    title: "Trust first",
    body: "Only approved doctors appear in the directory, and private patient data never appears on public pages.",
  },
  {
    icon: Sparkles,
    title: "Clarity over clutter",
    body: "Fees, experience, qualifications, and real availability are shown up front so you can decide with confidence.",
  },
  {
    icon: HeartHandshake,
    title: "Care that respects time",
    body: "Booking, rescheduling, and cancellation are designed to take seconds, not phone calls.",
  },
];

const PRINCIPLES = [
  {
    icon: Users,
    title: "Patient-first",
    body: "Every decision starts with the person booking.",
  },
  {
    icon: Target,
    title: "One focus",
    body: "Get the right patient to the right doctor, faster.",
  },
  {
    icon: Stethoscope,
    title: "Doctor-ready",
    body: "Schedules and requests in a single view.",
  },
  {
    icon: HeartHandshake,
    title: "Local care",
    body: "Built for how clinics actually run.",
  },
];

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-mono text-[10px] font-medium tracking-[0.22em] text-[#B45309] uppercase">
      {children}
    </p>
  );
}

export default function AboutPage() {
  return (
    <>
      <PageMasthead
        eyebrow="About us"
        title={
          <>
            Care that respects{" "}
            <em className="font-normal text-[#0F766E] italic">your time.</em>
          </>
        }
        description="Doctor Appointment is a patient-first booking platform. We connect people with verified specialists, show real schedules instead of phone numbers, and keep every visit organised in one dashboard."
        aside={
          <div className="flex flex-wrap gap-3">
            <Link
              href="/doctors"
              className={cn(
                buttonVariants(),
                "h-11 rounded-none bg-[#10151D] px-5 hover:bg-[#10151D]/90",
              )}
            >
              Find a doctor
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/how-it-works"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-11 rounded-none border-[#10151d]/25 px-5",
              )}
            >
              How it works
            </Link>
          </div>
        }
      />

      <section className="bg-white">
        <div className="page-container">
          <StatsStrip />
        </div>
      </section>

      {/* Mission */}
      <section className="border-b border-[#E3DDD0] bg-white">
        <div className="page-container grid gap-10 py-14 sm:py-16 lg:grid-cols-2 lg:items-start lg:gap-16">
          <div>
            <SectionLabel>Our mission</SectionLabel>
            <h2 className="font-display mt-3 text-3xl font-medium tracking-tight text-[#10151D] sm:text-4xl">
              Make every appointment feel simple
            </h2>
            <div className="mt-5 max-w-xl space-y-4 text-[15px] leading-relaxed text-[#47505E]">
              <p>
                Finding care often means calling several chambers, waiting on
                hold, and hoping a slot is still open. We built a single place
                where patients can see who is available, what it costs, and when
                they can be seen.
              </p>
              <p>
                Doctors get a clear view of their schedule and booking requests,
                so they can spend less time coordinating and more time with
                patients.
              </p>
            </div>
          </div>

          <dl className="border-t border-[#10151D]">
            {PRINCIPLES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="grid grid-cols-[2rem_minmax(0,1fr)] gap-4 border-b border-[#E3DDD0] py-5"
                >
                  <Icon className="mt-0.5 size-5 text-[#0F766E]" />
                  <div>
                    <dt className="text-[15px] font-semibold text-[#10151D]">
                      {item.title}
                    </dt>
                    <dd className="mt-0.5 text-sm text-[#5B6472]">{item.body}</dd>
                  </div>
                </div>
              );
            })}
          </dl>
        </div>
      </section>

      {/* Values */}
      <section className="bg-[#FAF8F2]">
        <div className="page-container py-14 sm:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <SectionLabel>What we value</SectionLabel>
              <h2 className="font-display mt-3 text-3xl font-medium tracking-tight text-[#10151D] sm:text-4xl">
                Principles behind the product
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-[#5B6472]">
              These ideas shape what we build, what we leave out, and how the
              product behaves on a busy morning.
            </p>
          </div>

          <div className="mt-10 grid gap-10 md:grid-cols-3 md:gap-8">
            {VALUES.map((value, index) => {
              const Icon = value.icon;
              return (
                <div
                  key={value.title}
                  className="border-t border-[#10151D] pt-4"
                >
                  <div className="flex items-center justify-between">
                    <Icon className="size-5 text-[#0F766E]" />
                    <span className="font-mono text-[10px] tracking-[0.16em] text-[#B45309]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="font-display mt-4 text-xl font-medium tracking-tight text-[#10151D]">
                    {value.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#5B6472]">
                    {value.body}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#10151D] py-14 text-white sm:py-16">
        <div className="page-container flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-[10px] tracking-[0.22em] text-[#5EEAD4] uppercase">
              Care is one search away
            </p>
            <h2 className="font-display mt-3 text-3xl font-medium tracking-tight text-white sm:text-4xl">
              Create a free patient account and book your first visit.
            </h2>
          </div>
          <Link
            href="/register"
            className={cn(
              buttonVariants({ variant: "secondary" }),
              "h-11 shrink-0 rounded-none bg-white px-5 text-[#10151D] hover:bg-white/90",
            )}
          >
            Get started free
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
