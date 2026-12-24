import { Suspense } from "react";
import { BookingWizard } from "@/components/patient/booking-wizard";
import { Skeleton } from "@/components/ui/skeleton";

export default function BookAppointmentPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl space-y-4">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-8 w-full rounded-full" />
          <Skeleton className="h-28 w-full rounded-2xl" />
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      }
    >
      <BookingWizard />
    </Suspense>
  );
}
