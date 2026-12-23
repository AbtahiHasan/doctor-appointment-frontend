import { buttonVariants } from "@/components/ui/button";
import { googleSignInUrl } from "@/lib/api";
import { cn } from "@/lib/utils";

export function GoogleSignInButton() {
  return (
    <a
      href={googleSignInUrl()}
      className={cn(buttonVariants({ variant: "outline" }), "w-full")}
    >
      Continue with Google
    </a>
  );
}
