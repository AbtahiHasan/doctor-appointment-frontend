import type { ReactNode } from "react";

export function PageMasthead({
  eyebrow,
  title,
  description,
  aside,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <section className="border-b border-[#E3DDD0]">
      <div className="page-container flex flex-col gap-8 py-12 sm:py-16 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <p className="flex items-center gap-3 font-mono text-[10px] font-medium tracking-[0.22em] text-[#9A3412] uppercase">
            <span aria-hidden className="h-px w-7 bg-[#9A3412]" />
            {eyebrow}
          </p>
          <h1 className="font-display mt-5 text-[clamp(2.4rem,5vw,3.6rem)] leading-[1.02] font-semibold tracking-[-0.02em] text-[#10151D]">
            {title}
          </h1>
          {description && (
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#47505E]">
              {description}
            </p>
          )}
        </div>
        {aside && <div className="shrink-0">{aside}</div>}
      </div>
    </section>
  );
}
