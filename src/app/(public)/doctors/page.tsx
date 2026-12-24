import { Suspense } from "react";
import type { Metadata } from "next";
import { DoctorsDirectory } from "@/components/public/doctors-directory";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Find a doctor",
  description:
    "Browse verified specialists, compare experience and fees, and book an appointment online.",
};

function DirectoryFallback() {
  return (
    <div className="page-container py-12">
      <Skeleton className="h-8 w-56" />
      <Skeleton className="mt-3 h-4 w-96 max-w-full" />
      <Skeleton className="mt-6 h-24 w-full rounded-2xl" />
      <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-72 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

export default function DoctorsPage() {
  return (
    <Suspense fallback={<DirectoryFallback />}>
      <DoctorsDirectory />
    </Suspense>
  );
}
