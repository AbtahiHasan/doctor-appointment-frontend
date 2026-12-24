import { Suspense } from "react";
import { AppointmentDetail } from "@/components/patient/appointment-detail";
import { Skeleton } from "@/components/ui/skeleton";

export default async function AppointmentDetailPage(
  props: PageProps<"/dashboard/appointments/[id]">,
) {
  const { id } = await props.params;
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl space-y-4">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      }
    >
      <AppointmentDetail id={id} />
    </Suspense>
  );
}
