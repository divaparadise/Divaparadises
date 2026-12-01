import Link from "next/link";
import type { ReactNode } from "react";

import type { ButtonVariant } from "@/types/site";

type ButtonLinkProps = {
  href: string;
  children: ReactNode;
  variant?: ButtonVariant;
  size?: "sm" | "md" | "lg";
  className?: string;
};

const BASE_CLASS =
  "group/btn relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full font-medium transition duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/70 focus-visible:ring-offset-2 focus-visible:ring-offset-ink";

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary:
    "bg-gradient-to-r from-gold via-amber-200 to-gold text-ink shadow-[0_18px_45px_-18px_rgba(245,201,122,0.85)] hover:shadow-[0_24px_55px_-14px_rgba(245,201,122,1)] hover:brightness-105",
  secondary:
    "border border-white/15 bg-white/5 text-paper backdrop-blur-md hover:border-brand/60 hover:bg-white/10",
  ghost: "text-muted hover:text-paper",
};

const SIZE_CLASS = {
  sm: "px-4 py-2 text-xs",
  md: "px-5 py-2.5 text-sm",
  lg: "px-8 py-3.5 text-sm sm:text-base",
};

export function ButtonLink({
  href,
  children,
  variant = "primary",
  size = "lg",
  className = "",
}: ButtonLinkProps) {
  return (
    <Link
      href={href}
      className={`${BASE_CLASS} ${VARIANT_CLASS[variant]} ${SIZE_CLASS[size]} ${className}`}
    >
      <span className="relative z-10 inline-flex items-center justify-center gap-2">
        {children}
      </span>
    </Link>
  );
}
