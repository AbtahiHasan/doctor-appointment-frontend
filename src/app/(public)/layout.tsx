import type { ReactNode } from "react";
import { Fraunces } from "next/font/google";
import { SiteFooter } from "@/components/public/site-footer";
import { SiteHeader } from "@/components/public/site-header";

const fraunces = Fraunces({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-fraunces",
});

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div
      className={`${fraunces.variable} flex min-h-full flex-1 flex-col bg-[#FAF8F2] text-[#10151D]`}
    >
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
