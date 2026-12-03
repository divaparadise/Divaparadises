import Link from "next/link";

import { CopyrightYear } from "@/components/ui/copyright-year";
import type { FooterTone, FooterVariant } from "@/types/site";
import {
  COPYRIGHT_HOLDER,
  FOOTER_CREDIT,
  FOOTER_DESCRIPTION,
  footerLinks,
  RECORDS_LABEL,
  SITE_NAME,
  SITE_TAGLINE,
} from "@/lib/site-content";
import { cn } from "@/lib/utils";

/** ธีมสีของ footer — นิยามอยู่ที่ types/site.ts (ใช้ร่วมกับ PlatformFooterRule) */
export type { FooterTone, FooterVariant } from "@/types/site";

type ToneStyles = {
  footer: string;
  brand: string;
  link: string;
  legal: string;
  gradient: string;
  accent: string;
  badge: string;
};

const TONE_STYLES: Record<FooterTone, ToneStyles> = {
  default: {
    footer: "border-white/5 bg-ink-soft/60 text-muted",
    brand: "text-paper/85 hover:text-paper",
    link: "text-muted hover:text-paper",
    legal: "text-muted/80",
    gradient: "from-brand-soft via-accent to-gold",
    accent: "text-brand-soft",
    badge: "border-gold/25 bg-gold/10 text-gold/90",
  },
  iri: {
    footer: "border-iri-line/70 bg-iri-void text-iri-mist",
    brand: "text-iri-ivory/85 hover:text-iri-champagne",
    link: "text-iri-mist/70 hover:text-iri-champagne",
    legal: "text-iri-mist/70",
    gradient: "from-iri-gold-light via-iri-champagne to-iri-rose",
    accent: "text-iri-champagne",
    badge: "border-iri-gold/30 bg-iri-gold/10 text-iri-gold-light/90",
  },
};

type FooterProps = {
  /** รูปแบบ: "full" (หน้าแรก) หรือ "compact" (ทุกหน้าอื่น) — ค่าเริ่มต้น compact */
  variant?: FooterVariant;
  /** ธีมสี: "iri" สำหรับหน้า auth (Iridescent Fantasy) */
  tone?: FooterTone;
  /** แสดงลิงก์ About / Support / Privacy / Terms */
  showLinks?: boolean;
  className?: string;
};

/**
 * Footer — แม่แบบ (master template) ของ footer ทั้งเว็บ
 * ---------------------------------------------------------------------------
 * เป็น presentational template ล้วน ๆ: ไม่ประกาศในหน้าเอง แต่ถูกเรียกโดย
 * <PlatformFooter /> (route-aware) ที่ mount ครั้งเดียวใน `src/app/layout.tsx`
 *   variant="full"     → หน้าแรก (brand block + คำอธิบาย + nav + เครดิต)
 *   variant="compact"  → หน้าอื่น (ค่าเริ่มต้น)
 *   tone="iri"         → ธีม Iridescent Fantasy (หน้า auth)
 * ข้อความและลิงก์ทั้งหมดมาจาก `src/lib/site-content.ts` (single source of truth)
 */
export function Footer({
  variant = "compact",
  tone = "default",
  showLinks = true,
  className,
}: FooterProps) {
  const styles = TONE_STYLES[tone];
  const isFull = variant === "full";

  return (
    <footer
      className={cn(
        "relative border-t",
        isFull ? "overflow-hidden px-5 pt-14 pb-10 sm:px-8" : "px-5 py-7 sm:px-8",
        styles.footer,
        className
      )}
    >
      {/* แสงออโรร่าจาง ๆ ด้านบน Footer (เฉพาะ variant full) */}
      {isFull ? (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 -top-32 h-64 bg-[radial-gradient(ellipse_60%_100%_at_50%_100%,rgba(168,85,247,0.22),transparent_70%)]"
        />
      ) : null}

      <div className="relative mx-auto max-w-7xl">
        {isFull ? (
          <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
            <div className="max-w-sm">
              <p className="text-sm font-semibold uppercase tracking-[0.34em] text-paper">
                {SITE_NAME}
              </p>
              <p className="mt-2 text-[10px] uppercase tracking-[0.28em] text-brand-soft">
                {SITE_TAGLINE}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-muted">
                {FOOTER_DESCRIPTION}
              </p>
            </div>

            {showLinks ? <FooterNav styles={styles} size="md" /> : null}
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[10px] uppercase tracking-[0.26em] md:justify-between">
            <Link href="/" className={cn("font-semibold transition", styles.brand)}>
              {SITE_NAME}
            </Link>

            {showLinks ? <FooterNav styles={styles} size="sm" /> : null}
          </div>
        )}

        {isFull ? (
          <div
            aria-hidden
            className="mt-12 h-px w-full bg-gradient-to-r from-transparent via-brand/45 to-transparent"
          />
        ) : null}

        {/* ── บล็อกลิขสิทธิ์ (ใช้ร่วมทุก variant) ───────────────────────── */}
        <div
          className={cn(
            "flex flex-col items-center gap-4 text-center md:flex-row md:items-center md:justify-between md:text-left",
            isFull ? "mt-8" : "mt-5"
          )}
        >
          <p className={cn("text-[11px] uppercase tracking-[0.22em]", styles.legal)}>
            © <CopyrightYear />{" "}
            <span
              className={cn(
                "bg-gradient-to-r bg-clip-text font-semibold text-transparent",
                styles.gradient
              )}
            >
              {SITE_NAME}.COM
            </span>
            <span aria-hidden className="mx-2 opacity-40">
              ·
            </span>
            <span>All Rights Reserved.</span>
          </p>

          <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-2 text-[11px]">
            <span className={styles.legal}>
              Copyright © <CopyrightYear />{" "}
              <span className={cn("font-medium", styles.accent)}>{COPYRIGHT_HOLDER}</span>
            </span>
            <span aria-hidden className={cn("opacity-50", styles.accent)}>
              ✦
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-medium uppercase tracking-[0.18em]",
                styles.badge
              )}
            >
              <span aria-hidden className="size-1 rounded-full bg-current" />
              {RECORDS_LABEL}
            </span>
          </p>
        </div>

        {isFull ? (
          <p className="mt-7 text-center text-[10px] uppercase tracking-[0.3em] text-muted/35">
            {FOOTER_CREDIT}
          </p>
        ) : null}
      </div>
    </footer>
  );
}

/** nav ของ footer — ใช้ข้อมูลชุดเดียว (footerLinks) ทั้งสอง variant */
function FooterNav({ styles, size }: { styles: ToneStyles; size: "md" | "sm" }) {
  return (
    <nav
      aria-label="Footer"
      className={cn(
        "flex flex-wrap items-center gap-y-2",
        size === "md"
          ? "gap-x-8 text-sm"
          : "gap-x-4 text-[10px] uppercase tracking-[0.2em]"
      )}
    >
      {footerLinks.map((link) => (
        <Link
          key={link.label}
          href={link.href}
          className={cn("transition", styles.link)}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
