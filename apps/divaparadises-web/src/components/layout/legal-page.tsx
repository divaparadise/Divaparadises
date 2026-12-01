import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

/**
 * โครงหน้านิติกรรม/ช่วยเหลือ (Terms · Privacy · Support)
 * ใช้ shell เดียวกันเพื่อความสม่ำเสมอและลิงก์กลับได้ทุกหน้า
 */
export function LegalPage({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="relative min-h-dvh bg-ink px-5 py-16 sm:px-8">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(ellipse 70% 50% at 50% 0%, rgba(124,58,237,0.28), transparent 70%)",
        }}
      />

      <div className="mx-auto w-full max-w-2xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.35em] text-muted transition hover:text-paper"
        >
          ← DIVAPARADISES
        </Link>

        <p className="mt-8 text-[10px] uppercase tracking-[0.4em] text-brand-soft">{eyebrow}</p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-paper sm:text-3xl">{title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">{description}</p>

        <div className="mt-8 flex flex-col gap-6 rounded-3xl border border-line bg-surface/40 p-6 text-sm leading-relaxed text-paper/80 backdrop-blur sm:p-8">
          {children}
        </div>

        <div className="mt-8 flex flex-wrap gap-4 text-[11px] text-muted/70">
          <Link href="/login" className="transition hover:text-paper">
            เข้าสู่ระบบ
          </Link>
          <Link href="/register" className="transition hover:text-paper">
            สมัครสมาชิก
          </Link>
          <Link href="/support" className="transition hover:text-paper">
            Need Help?
          </Link>
          <Link href="/terms" className="transition hover:text-paper">
            Terms
          </Link>
          <Link href="/privacy" className="transition hover:text-paper">
            Privacy
          </Link>
        </div>
      </div>
    </main>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-sm font-semibold text-paper">{title}</h2>
      <div className="flex flex-col gap-2 text-paper/70">{children}</div>
    </section>
  );
}

export const legalMetadata = (title: string, description: string): Metadata => ({
  title: `${title} — DIVAPARADISES`,
  description,
});
