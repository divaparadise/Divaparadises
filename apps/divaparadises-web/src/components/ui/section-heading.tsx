import Link from "next/link";

import { ArrowRightIcon } from "@/components/ui/icons";
import type { SectionCopy } from "@/types/site";

type SectionHeadingProps = Pick<
  SectionCopy,
  "eyebrow" | "title" | "description" | "action"
> & {
  align?: "left" | "center";
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  align = "left",
  className = "",
}: SectionHeadingProps) {
  const isCenter = align === "center";

  return (
    <div
      className={`flex flex-col gap-4 ${isCenter ? "items-center text-center" : "items-start"} ${className}`}
    >
      <div
        className={`flex w-full gap-6 ${isCenter ? "flex-col items-center" : "items-end justify-between"}`}
      >
        <div className={isCenter ? "flex flex-col items-center" : ""}>
          <span className="inline-flex items-center gap-3 text-[10px] font-medium uppercase tracking-[0.4em] text-brand-soft">
            <span className="h-px w-8 bg-gradient-to-r from-transparent to-brand" />
            {eyebrow}
          </span>

          <h2 className="mt-4 text-2xl font-semibold tracking-tight text-paper sm:text-3xl lg:text-4xl">
            {title}
          </h2>
        </div>

        {action ? (
          <Link
            href={action.href}
            className="group hidden shrink-0 items-center gap-2 text-[11px] uppercase tracking-[0.25em] text-muted transition hover:text-gold sm:inline-flex"
          >
            {action.label}
            <ArrowRightIcon className="size-4 transition group-hover:translate-x-1" />
          </Link>
        ) : null}
      </div>

      <p
        className={`max-w-2xl text-sm leading-relaxed text-muted ${isCenter ? "text-balance" : ""}`}
      >
        {description}
      </p>
    </div>
  );
}
