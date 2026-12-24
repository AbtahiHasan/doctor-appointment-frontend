import Link from "next/link";
import { ArrowRight, ArrowUpRight, BadgeCheck } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import type { PublicDoctorSummary } from "@/lib/api";
import { formatDate, formatFee } from "@/lib/format";
import { cn } from "@/lib/utils";

export function doctorBookHref(doctorId: string) {
  const next = encodeURIComponent(`/dashboard/book?doctor=${doctorId}`);
  return `/login?next=${next}`;
}

export function PublicDoctorCard({
  doctor,
  bookHref,
  className,
}: {
  doctor: PublicDoctorSummary;
  bookHref?: string;
  className?: string;
}) {
  const name = doctor.user.name;
  const qualification = doctor.qualification ?? "Qualification not listed";
  const experience =
    doctor.experience_years !== null
      ? `${doctor.experience_years} years`
      : "Not listed";

  return (
    <article
      className={cn(
        "group/card flex flex-col border border-[#E3DDD0] bg-white transition-colors duration-200 hover:border-[#10151d]/45",
        className,
      )}
    >
      <div className="flex items-start gap-4 p-5">
        <Avatar
          name={name}
          src={doctor.user.avatar_url}
          size="lg"
          className="size-12 rounded-none bg-[#EFE8DA] text-[#7C2D12]"
        />
        <div className="min-w-0 flex-1">
          <h3 className="font-display truncate text-lg font-medium tracking-tight text-[#10151D]">
            {name}
          </h3>
          <p className="mt-0.5 truncate font-mono text-[10px] tracking-[0.14em] text-[#B45309] uppercase">
            {doctor.specialization.name}
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[9px] tracking-[0.12em] text-[#0F766E] uppercase">
          <BadgeCheck className="size-3.5" />
          Verified
        </span>
      </div>

      <dl className="mx-5 divide-y divide-[#E3DDD0] border-y border-[#E3DDD0] text-sm">
        <div className="flex items-baseline justify-between gap-4 py-2.5">
          <dt className="text-[#8A8172]">Qualification</dt>
          <dd className="max-w-[62%] truncate text-right font-medium text-[#10151D]">
            {qualification}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 py-2.5">
          <dt className="text-[#8A8172]">Experience</dt>
          <dd className="font-medium text-[#10151D]">{experience}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 py-2.5">
          <dt className="text-[#8A8172]">Fee</dt>
          <dd className="font-medium text-[#10151D]">
            {formatFee(doctor.consultation_fee)}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 py-2.5">
          <dt className="text-[#8A8172]">Next open</dt>
          <dd className="font-medium text-[#0F766E]">
            {doctor.next_available_date
              ? formatDate(doctor.next_available_date)
              : "Ask the clinic"}
          </dd>
        </div>
      </dl>

      <div className="mt-auto flex items-center justify-between gap-3 p-5 pt-4">
        <Link
          href={`/doctors/${doctor.id}`}
          className="inline-flex items-center gap-1 text-sm font-medium text-[#47505E] underline-offset-4 hover:text-[#10151D] hover:underline"
        >
          View profile
          <ArrowUpRight className="size-3.5" />
        </Link>
        <Link
          href={bookHref ?? doctorBookHref(doctor.id)}
          className="inline-flex h-9 items-center gap-1.5 bg-[#10151D] px-4 text-sm font-medium text-[#FAF8F2] transition-colors hover:bg-[#0F766E]"
        >
          Book
          <ArrowRight className="size-3.5" />
        </Link>
      </div>
    </article>
  );
}

export function PublicDoctorCardSkeleton() {
  return (
    <div className="flex flex-col border border-[#E3DDD0] bg-white p-5">
      <div className="flex items-start gap-4">
        <div className="size-12 animate-pulse rounded-none bg-[#F1ECE2]" />
        <div className="flex-1 space-y-2">
          <div className="h-5 w-2/3 animate-pulse rounded bg-[#F1ECE2]" />
          <div className="h-2.5 w-1/3 animate-pulse rounded bg-[#F1ECE2]" />
        </div>
      </div>
      <div className="mt-5 space-y-3 border-y border-[#E3DDD0] py-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="flex items-center justify-between gap-4">
            <div className="h-3 w-1/4 animate-pulse rounded bg-[#F1ECE2]" />
            <div className="h-3 w-1/3 animate-pulse rounded bg-[#F1ECE2]" />
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="h-4 w-24 animate-pulse rounded bg-[#F1ECE2]" />
        <div className="h-9 w-20 animate-pulse rounded bg-[#F1ECE2]" />
      </div>
    </div>
  );
}
