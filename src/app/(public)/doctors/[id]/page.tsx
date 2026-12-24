import { Suspense } from "react";
import type { Metadata } from "next";
import { DoctorProfile } from "@/components/public/doctor-profile";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Doctor profile",
  description:
    "View qualifications, weekly schedule, consultation fee, and book an appointment.",
};

// Dynamic profile id: render at request time.
export const instant = false;

export default async function DoctorProfilePage(
  props: PageProps<"/doctors/[id]">,
) {
  const { id } = await props.params;
  return (
    <Suspense
      fallback={
        <div className="page-container py-12">
          <Skeleton className="h-4 w-32" />
          <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
            <Skeleton className="h-96 rounded-2xl" />
            <Skeleton className="h-72 rounded-2xl" />
          </div>
        </div>
      }
    >
      <DoctorProfile id={id} />
    </Suspense>
  );
}
