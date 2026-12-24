import { type ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export function IdentityCell({
  name,
  email,
  src,
  meta,
  className,
}: {
  name: string;
  email?: string | null;
  src?: string | null;
  meta?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 items-center gap-3", className)}>
      <Avatar name={name} src={src} size="sm" />
      <div className="min-w-0">
        <p className="truncate text-[13px] font-medium text-foreground">
          {name}
        </p>
        {email && (
          <p className="truncate text-[12px] text-muted-foreground">{email}</p>
        )}
        {meta && (
          <div className="mt-0.5 truncate text-[12px] text-muted-foreground">
            {meta}
          </div>
        )}
      </div>
    </div>
  );
}
