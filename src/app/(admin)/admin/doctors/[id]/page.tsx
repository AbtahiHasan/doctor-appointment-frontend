import { Suspense } from "react";
import { AdminDoctorDetail } from "@/components/admin/doctor-detail";

export default async function AdminDoctorDetailPage(
  props: PageProps<"/admin/doctors/[id]">,
) {
  const { id } = await props.params;
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Loading doctor…</p>}>
      <AdminDoctorDetail id={id} />
    </Suspense>
  );
}
