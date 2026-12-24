import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { AvailabilityBoard } from "@/components/public/home/availability-board";
import { DoctorRoster } from "@/components/public/home/doctor-roster";
import { HomeStats } from "@/components/public/home/home-stats";
import { SpecialtyIndex } from "@/components/public/home/specialty-index";
import { HeroSearch } from "@/components/public/hero-search";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    title: "Search the directory",
    description:
      "Filter by specialty or doctor, compare qualifications, and see the fee before you commit.",
  },
  {
    title: "Choose a real slot",
    description:
      "Dates and times come straight from the doctor's published schedule — no double booking.",
  },
  {
    title: "Walk in, not call in",
    description:
      "Track confirmation, cancel, or rebook from your dashboard. Updates arrive as they happen.",
  },
];

const FEATURES = [
  {
    title: "Verified specialists",
    description:
      "Every doctor is reviewed and approved before their profile appears in the directory.",
  },
  {
    title: "Real availability",
    description:
      "Open slots are generated from each doctor's weekly schedule, so the time you pick is genuinely free.",
  },
  {
    title: "Private by default",
    description:
      "Your details and visit notes stay behind your sign-in and are never shown on public pages.",
  },
  {
    title: "No phone tag",
    description:
      "Confirmations, changes, and reminders land in your dashboard the moment they happen.",
  },
];

const TESTIMONIALS = [
  {
    quote:
      "I found a cardiologist, saw the next open slot, and booked in under two minutes. The reminders are a lifesaver.",
    name: "Farhana A.",
    detail: "Patient · Cardiology",
  },
  {
    quote:
      "My daughter's pediatrician's schedule is always up to date. No more calling the chamber to ask.",
    name: "Rashed K.",
    detail: "Parent · Pediatrics",
  },
  {
    quote:
      "The dashboard makes it easy to see what's confirmed, what's pending, and what I've already completed.",
    name: "Nusrat J.",
    detail: "Patient · Dermatology",
  },
];

const FAQS = [
  {
    question: "How do I book an appointment?",
    answer:
      "Create an account, open Find doctors, choose a specialist, then pick an available date and time. Your request is sent to the doctor for confirmation and you'll see the status in your dashboard.",
  },
  {
    question: "Is my appointment confirmed immediately?",
    answer:
      "No. Booking requests start as pending. Once your payment succeeds, the doctor confirms or rejects the request and your dashboard updates automatically. You can also see the outcome in your notifications.",
  },
  {
    question: "Can I cancel or rebook?",
    answer:
      "Yes. Cancel a pending or confirmed visit from My appointments. To change the time, cancel and book a new slot — the old slot is released for other patients.",
  },
  {
    question: "How much will the consultation cost?",
    answer:
      "Each doctor lists their consultation fee on their profile before you book, so you always know the price up front.",
  },
  {
    question: "Do I need to pay online?",
    answer:
      "Pay securely online via SSLCommerz when you book. Your payment holds the slot, then the doctor confirms the appointment. If they reject it, your payment is refunded.",
  },
];

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-mono text-[10px] font-medium tracking-[0.22em] text-[#B45309] uppercase">
      {children}
    </p>
  );
}

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="border-b border-[#E3DDD0] bg-[#FAF8F2]">
        <div className="page-container grid gap-12 py-14 sm:py-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16 lg:py-24">
          <div className="max-w-2xl">
            <p className="flex items-center gap-3 font-mono text-[10px] font-medium tracking-[0.22em] text-[#9A3412] uppercase">
              <span aria-hidden className="h-px w-7 bg-[#9A3412]" />
              Appointments without the phone calls
            </p>

            <h1 className="font-display mt-6 text-[clamp(2.7rem,6vw,4.6rem)] leading-[0.98] font-semibold tracking-[-0.02em] text-[#10151D]">
              See the right doctor,{" "}
              <em className="font-normal text-[#0F766E] italic">sooner.</em>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#47505E] sm:text-lg">
              Browse verified specialists, check the days they are actually
              free, and book in under two minutes. Your visits, notes, and
              updates stay in one calm place.
            </p>

            <HeroSearch />

            <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-[10px] tracking-[0.14em] text-[#7A7466] uppercase">
              <span>Verified specialists</span>
              <span aria-hidden className="text-[#C9C2B4]">
                /
              </span>
              <span>Free to book</span>
              <span aria-hidden className="text-[#C9C2B4]">
                /
              </span>
              <span>Pay at the clinic</span>
            </div>
          </div>

          <AvailabilityBoard />
        </div>
      </section>

      {/* Numbers */}
      <section className="bg-white">
        <div className="page-container">
          <HomeStats />
        </div>
      </section>

      {/* Specialties */}
      <section className="bg-[#FAF8F2] py-16 sm:py-20">
        <div className="page-container grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <SectionLabel>Specialties</SectionLabel>
            <h2 className="font-display mt-3 text-3xl font-medium tracking-tight text-[#10151D] sm:text-4xl">
              Start with your concern
            </h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[#47505E]">
              Not sure who to see? Begin with the area that is bothering you and
              we will show the specialists who cover it.
            </p>
            <Link
              href="/specializations"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#1D4ED8] underline-offset-4 hover:underline"
            >
              All specialties
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <div>
            <SpecialtyIndex />
            <p className="mt-4 font-mono text-[10px] tracking-[0.14em] text-[#8A8172] uppercase">
              Pick a specialty to see its doctors
            </p>
          </div>
        </div>
      </section>

      {/* Doctors */}
      <section className="border-y border-[#E3DDD0] bg-white py-16 sm:py-20">
        <div className="page-container">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <SectionLabel>The roster</SectionLabel>
              <h2 className="font-display mt-3 max-w-xl text-3xl font-medium tracking-tight text-[#10151D] sm:text-4xl">
                A few of the specialists you can book
              </h2>
            </div>
            <Link
              href="/doctors"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-10 rounded-none border-[#10151d]/20 bg-transparent px-4",
              )}
            >
              Browse the directory
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="mt-10">
            <DoctorRoster />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-[#10151D] py-16 text-white sm:py-20">
        <div className="page-container">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="font-mono text-[10px] font-medium tracking-[0.22em] text-[#5EEAD4] uppercase">
                How it works
              </p>
              <h2 className="font-display mt-3 text-3xl font-medium tracking-tight text-white sm:text-4xl">
                Three steps. No phone tag.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-white/60">
              From “I should see someone” to a confirmed slot — without
              refreshing a queue number.
            </p>
          </div>

          <ol className="mt-12 grid gap-8 md:grid-cols-3 md:gap-10">
            {STEPS.map((step, index) => (
              <li key={step.title} className="border-t border-white/20 pt-5">
                <span className="font-mono text-[10px] tracking-[0.18em] text-[#5EEAD4]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="font-display mt-4 text-2xl font-medium tracking-tight text-white">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/60">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* What you get */}
      <section className="bg-[#FAF8F2] py-16 sm:py-20">
        <div className="page-container grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <SectionLabel>What you get</SectionLabel>
            <h2 className="font-display mt-3 text-3xl font-medium tracking-tight text-[#10151D] sm:text-4xl">
              Built around the visit, not the paperwork.
            </h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[#47505E]">
              The dashboard keeps the practical parts — confirmation, fees,
              cancellations — out of your way. No phone calls, no lost paper
              slips.
            </p>
            <Link
              href="/how-it-works"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#1D4ED8] underline-offset-4 hover:underline"
            >
              See the full picture
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <ul className="divide-y divide-[#E3DDD0] border-y border-[#E3DDD0]">
            {FEATURES.map((feature, index) => (
              <li
                key={feature.title}
                className="grid grid-cols-[2rem_1fr] gap-4 py-5"
              >
                <span className="font-mono text-[10px] tracking-[0.14em] text-[#B45309]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="text-[15px] font-semibold text-[#10151D]">
                    {feature.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#5B6472]">
                    {feature.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Testimonials */}
      <section className="border-y border-[#E3DDD0] bg-white py-16 sm:py-20">
        <div className="page-container">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <SectionLabel>Notes from patients</SectionLabel>
              <h2 className="font-display mt-3 text-3xl font-medium tracking-tight text-[#10151D] sm:text-4xl">
                In their own words
              </h2>
            </div>
          </div>

          <div className="mt-10 grid gap-10 md:grid-cols-3 md:gap-0 md:divide-x md:divide-[#E3DDD0]">
            {TESTIMONIALS.map((testimonial, index) => (
              <figure
                key={testimonial.name}
                className={cn(
                  "md:px-8",
                  index === 0 && "md:pl-0",
                  index === TESTIMONIALS.length - 1 && "md:pr-0",
                )}
              >
                <span
                  aria-hidden
                  className="font-display block text-5xl leading-none text-[#0F766E]"
                >
                  “
                </span>
                <blockquote className="font-display mt-2 text-xl leading-snug text-[#10151D]">
                  {testimonial.quote}
                </blockquote>
                <figcaption className="mt-5 border-t border-[#E3DDD0] pt-3 font-mono text-[10px] tracking-[0.14em] text-[#6B7280] uppercase">
                  {testimonial.name}
                  <span aria-hidden className="mx-1.5 text-[#C9C2B4]">
                    /
                  </span>
                  {testimonial.detail}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-[#FAF8F2] py-16 sm:py-20">
        <div className="page-container grid gap-8 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <SectionLabel>FAQ</SectionLabel>
            <h2 className="font-display mt-3 text-3xl font-medium tracking-tight text-[#10151D] sm:text-4xl">
              Before you book
            </h2>
            <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-[#47505E]">
              The short answers. If you need more, the patient dashboard walks
              you through every step.
            </p>
            <Link
              href="/how-it-works"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#1D4ED8] underline-offset-4 hover:underline"
            >
              How booking works
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <Accordion
            defaultValue={[0]}
            className="border-t border-[#10151D]/80"
          >
            {FAQS.map((faq, index) => (
              <AccordionItem
                key={faq.question}
                value={index}
                className="rounded-none border-x-0 border-t-0 border-b border-[#E3DDD0] bg-transparent px-0 data-open:shadow-none"
              >
                <AccordionTrigger className="py-5 text-[15px] font-medium text-[#10151D] hover:text-[#0F766E]">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-[#5B6472]">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#0F766E] py-14 text-white sm:py-16">
        <div className="page-container flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-[10px] font-medium tracking-[0.22em] text-white/60 uppercase">
              Ready when you are
            </p>
            <h2 className="font-display mt-3 text-3xl font-medium tracking-tight text-white sm:text-4xl">
              Your next appointment is a couple of clicks away.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/70">
              Create a free patient account, or browse the directory first.
              Booking takes about two minutes.
            </p>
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
              <ArrowUpRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
