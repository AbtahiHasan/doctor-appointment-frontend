import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BellRing,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Search,
  ShieldCheck,
  UserRoundCheck,
  XCircle,
} from "lucide-react";
import { PageMasthead } from "@/components/public/page-masthead";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "How it works",
  description:
    "Learn how booking, payment, confirmation, and cancellation work on Doctor Appointment.",
};

const STEPS = [
  {
    icon: Search,
    title: "Find your doctor",
    body: "Search by name or specialty. Each listing shows qualifications, experience, consultation fee, and the next available day.",
    points: [
      "Filter by specialty and sort by fee or experience",
      "See real availability, not a call-back promise",
      "Open a full profile before you decide",
    ],
  },
  {
    icon: CalendarCheck,
    title: "Choose a date and slot",
    body: "Open the booking wizard, pick an available day, and choose a time. Add a short reason so the doctor can prepare.",
    points: [
      "Slots come directly from each doctor's weekly schedule",
      "Booked slots disappear immediately",
      "Review everything before you confirm",
    ],
  },
  {
    icon: UserRoundCheck,
    title: "Get confirmation",
    body: "Pay securely to hold the slot. Your request stays Pending until the doctor confirms or rejects it, and you see the update in your dashboard and notifications.",
    points: [
      "Status changes are visible in My appointments",
      "Doctor rejection includes a reason when provided",
      "Visit the clinic at your confirmed time",
    ],
  },
];

const STATUSES = [
  {
    icon: CalendarClock,
    label: "Pending",
    body: "Your request was received and is waiting for the doctor to review it.",
  },
  {
    icon: CheckCircle2,
    label: "Confirmed",
    body: "The doctor accepted your slot. You are expected at the listed time.",
  },
  {
    icon: XCircle,
    label: "Rejected",
    body: "The doctor could not take the slot. The reason is shown on the appointment.",
  },
  {
    icon: XCircle,
    label: "Cancelled",
    body: "You cancelled the visit. The slot is released for other patients.",
  },
  {
    icon: ClipboardList,
    label: "Completed",
    body: "The visit is finished and stored in your history.",
  },
];

const HELP = [
  {
    icon: CalendarClock,
    title: "Changing your time",
    body: "Need a different slot? Cancel the current appointment and book a new one with the same doctor. The old time is released right away.",
  },
  {
    icon: XCircle,
    title: "Cancellation",
    body: "Pending and confirmed visits can be cancelled from My appointments. Add an optional reason for the doctor.",
  },
  {
    icon: ShieldCheck,
    title: "Your privacy",
    body: "Appointment reasons and contact details are only visible to you and your doctor — never on public profiles.",
  },
];

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-mono text-[10px] font-medium tracking-[0.22em] text-[#B45309] uppercase">
      {children}
    </p>
  );
}

export default function HowItWorksPage() {
  return (
    <>
      <PageMasthead
        eyebrow="How it works"
        title={
          <>
            From search to a{" "}
            <em className="font-normal text-[#0F766E] italic">confirmed</em>{" "}
            visit.
          </>
        }
        description="No phone calls and no guesswork. Here is exactly what happens when you book through Doctor Appointment."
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
              href="/register"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-11 rounded-none border-[#10151d]/25 px-5",
              )}
            >
              Create account
            </Link>
          </div>
        }
      />

      {/* Steps */}
      <section className="bg-white">
        <div className="page-container py-14 sm:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <SectionLabel>The process</SectionLabel>
              <h2 className="font-display mt-3 text-3xl font-medium tracking-tight text-[#10151D] sm:text-4xl">
                Three steps, start to finish
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-[#5B6472]">
              Every step is visible in your dashboard, so you are never left
              wondering what happened to a request.
            </p>
          </div>

          <ol className="mt-10 border-t border-[#10151D]">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <li
                  key={step.title}
                  className="grid gap-5 border-b border-[#E3DDD0] py-8 md:grid-cols-[5rem_minmax(0,1fr)_minmax(0,1fr)] md:gap-8"
                >
                  <div className="flex items-center gap-3 md:block">
                    <span className="font-mono text-[11px] tracking-[0.16em] text-[#B45309]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <Icon className="size-5 text-[#0F766E] md:mt-3 md:block" />
                  </div>
                  <div>
                    <h3 className="font-display text-2xl font-medium tracking-tight text-[#10151D]">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#5B6472]">
                      {step.body}
                    </p>
                  </div>
                  <ul className="space-y-2 text-sm text-[#5B6472] md:border-l md:border-[#E3DDD0] md:pl-8">
                    {step.points.map((point) => (
                      <li key={point} className="flex items-start gap-2.5">
                        <span
                          aria-hidden
                          className="mt-2 h-px w-3 shrink-0 bg-[#0F766E]"
                        />
                        {point}
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* Statuses */}
      <section className="border-y border-[#E3DDD0] bg-[#FAF8F2]">
        <div className="page-container grid gap-10 py-14 sm:py-16 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <SectionLabel>Appointment status</SectionLabel>
            <h2 className="font-display mt-3 text-3xl font-medium tracking-tight text-[#10151D] sm:text-4xl">
              What each status means
            </h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[#47505E]">
              Every booking moves through clear states. You can always see where
              yours stands.
            </p>
            <div className="mt-6 flex items-start gap-2.5 border border-[#E3DDD0] bg-white p-4 text-sm text-[#5B6472]">
              <BellRing className="mt-0.5 size-4 shrink-0 text-[#0F766E]" />
              <p>
                Status changes also create notifications, so check the bell in
                your dashboard after booking.
              </p>
            </div>
          </div>

          <ul className="border-t border-[#10151D]">
            {STATUSES.map((status) => {
              const Icon = status.icon;
              return (
                <li
                  key={status.label}
                  className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-4 border-b border-[#E3DDD0] py-5"
                >
                  <Icon className="mt-0.5 size-5 text-[#0F766E]" />
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.16em] text-[#9A3412] uppercase">
                      {status.label}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-[#10151D]">
                      {status.body}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Help */}
      <section className="bg-white">
        <div className="page-container py-14 sm:py-16">
          <div className="grid gap-10 md:grid-cols-3 md:gap-8">
            {HELP.map((item, index) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="border-t border-[#10151D] pt-4"
                >
                  <div className="flex items-center justify-between">
                    <Icon className="size-5 text-[#0F766E]" />
                    <span className="font-mono text-[10px] tracking-[0.16em] text-[#B45309]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="font-display mt-4 text-xl font-medium tracking-tight text-[#10151D]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#5B6472]">
                    {item.body}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#0F766E] py-14 text-white">
        <div className="page-container flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="font-mono text-[10px] tracking-[0.22em] text-white/60 uppercase">
              Ready when you are
            </p>
            <h2 className="font-display mt-3 text-3xl font-medium tracking-tight text-white sm:text-4xl">
              Your first booking takes about two minutes.
            </h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/register"
              className={cn(
                buttonVariants({ variant: "secondary" }),
                "h-11 rounded-none bg-white px-5 text-[#0F766E] hover:bg-white/90",
              )}
            >
              Create free account
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/doctors"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-11 rounded-none border-white/40 bg-transparent px-5 text-white hover:bg-white/10 hover:text-white",
              )}
            >
              Browse doctors
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
