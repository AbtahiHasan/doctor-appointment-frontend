"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useLogout } from "@/hooks/use-auth";

export function LogoutButton({ className }: { className?: string }) {
  const router = useRouter();
  const logout = useLogout();

  return (
    <Button
      variant="outline"
      className={className}
      disabled={logout.isPending}
      onClick={() =>
        logout.mutate(undefined, {
          onSettled: () => {
            router.push("/");
            router.refresh();
          },
        })
      }
    >
      {logout.isPending ? "Logging out…" : "Log out"}
    </Button>
  );
}
