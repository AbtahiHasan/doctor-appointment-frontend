"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, Stethoscope } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/doctors", label: "Find doctors" },
  { href: "/specializations", label: "Specialties" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/about", label: "About" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E3DDD0] bg-[#FAF8F2]/90 backdrop-blur-md">
      <div className="page-container flex h-16 items-center gap-3">
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center bg-[#10151D] text-[#FAF8F2]">
            <Stethoscope size={17} />
          </span>
          <span className="leading-tight">
            <span className="font-display block text-[19px] font-semibold tracking-tight text-[#10151D]">
              Doctor Appointment
            </span>
            <span className="hidden font-mono text-[9px] tracking-[0.16em] text-[#8A8172] uppercase sm:block">
              Care, booked in minutes
            </span>
          </span>
        </Link>

        <nav className="ml-8 hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "relative px-3 py-2 text-[13px] font-medium transition-colors",
                  active
                    ? "text-[#10151D] after:absolute after:inset-x-3 after:-bottom-0.5 after:h-px after:bg-[#10151D]"
                    : "text-[#6B7280] hover:text-[#10151D]",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Link
            href="/login"
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "hidden h-9 px-3 text-[#47505E] hover:bg-[#10151D]/5 hover:text-[#10151D] sm:inline-flex",
            )}
          >
            Log in
          </Link>
          <Link
            href="/register"
            className={cn(
              buttonVariants(),
              "hidden h-9 rounded-none bg-[#10151D] px-4 hover:bg-[#10151D]/90 sm:inline-flex",
            )}
          >
            Get started
          </Link>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-[#10151D] hover:bg-[#10151D]/5 lg:hidden"
                />
              }
            >
              <Menu size={20} />
              <span className="sr-only">Open menu</span>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="w-72 border-l border-[#E3DDD0] bg-[#FAF8F2] p-0"
            >
              <SheetTitle className="sr-only">Navigation</SheetTitle>
              <div className="flex h-16 items-center gap-2.5 border-b border-[#E3DDD0] px-5">
                <span className="flex size-9 items-center justify-center bg-[#10151D] text-[#FAF8F2]">
                  <Stethoscope size={17} />
                </span>
                <span className="font-display text-lg font-semibold tracking-tight text-[#10151D]">
                  Doctor Appointment
                </span>
              </div>
              <nav className="flex flex-col gap-1 p-4">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "px-3 py-2.5 text-sm font-medium",
                      pathname === link.href
                        ? "bg-[#10151D] text-[#FAF8F2]"
                        : "text-[#10151D] hover:bg-[#10151D]/5",
                    )}
                  >
                    {link.label}
                  </Link>
                ))}
                <div className="mt-4 flex flex-col gap-2 border-t border-[#E3DDD0] pt-4">
                  <Link
                    href="/login"
                    onClick={() => setOpen(false)}
                    className={cn(
                      buttonVariants({ variant: "outline" }),
                      "h-10 rounded-none border-[#10151d]/20 bg-transparent",
                    )}
                  >
                    Log in
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setOpen(false)}
                    className={cn(
                      buttonVariants(),
                      "h-10 rounded-none bg-[#10151D] hover:bg-[#10151D]/90",
                    )}
                  >
                    Get started
                  </Link>
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
