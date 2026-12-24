import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageMasthead } from "@/components/public/page-masthead";
import { SpecialtyGrid } from "@/components/public/specialty-grid";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Specialties",
  description:
    "Explore the medical specialties covered by verified doctors on Doctor Appointment.",
};

const NOTES = [
  { label: "Approved doctors only", detail: "Every profile is reviewed before it appears." },
  { label: "Book up to a week ahead", detail: "Real slots pulled from each doctor's schedule." },
  { label: "Fees shown up front", detail: "No surprises at the clinic." },
];

export default function SpecializationsPage() {
  return (
    <>
      <PageMasthead
        eyebrow="Specialties"
        title={
          <>
            Start with the{" "}
            <em className="font-normal text-[#0F766E] italic">concern,</em> not
            the category.
          </>
        }
        description="Every doctor on the platform is verified and assigned to a specialty, so you can begin with the kind of care you need."
        aside={
          <Link
            href="/doctors"
            className={cn(
              buttonVariants(),
              "h-11 rounded-none bg-[#10151D] px-5 hover:bg-[#10151D]/90",
            )}
          >
            Browse all doctors
            <ArrowRight className="size-4" />
          </Link>
        }
      />

      <section className="bg-white">
        <div className="page-container py-12 sm:py-16">
          <SpecialtyGrid />
        </div>
      </section>

      <section className="border-t border-[#E3DDD0]">
        <div className="page-container py-12">
          <dl className="grid gap-8 sm:grid-cols-3">
            {NOTES.map((note, index) => (
              <div
                key={note.label}
                className="border-t border-[#10151D] pt-4"
              >
                <span className="font-mono text-[10px] tracking-[0.16em] text-[#B45309]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <dt className="mt-3 text-sm font-semibold text-[#10151D]">
                  {note.label}
                </dt>
                <dd className="mt-1 text-sm leading-relaxed text-[#5B6472]">
                  {note.detail}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="border-t border-[#E3DDD0] bg-white">
        <div className="page-container flex flex-col gap-5 py-12 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <p className="font-mono text-[10px] tracking-[0.18em] text-[#9A3412] uppercase">
              Not sure where to start?
            </p>
            <h2 className="font-display mt-2 text-2xl font-medium tracking-tight text-[#10151D] sm:text-3xl">
              See every doctor, then narrow down.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#5B6472]">
              Compare focus areas, experience, and fees. Or ask your current
              physician for a referral.
            </p>
          </div>
          <Link
            href="/doctors"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-11 shrink-0 rounded-none border-[#10151d]/25 px-5",
            )}
          >
            Open the directory
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
