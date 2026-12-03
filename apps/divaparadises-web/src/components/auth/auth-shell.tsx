import Link from "next/link";
import type { ReactNode } from "react";

type AuthShellProps = {
  title?: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
};

/**
 * AuthShell — กรอบกลางหน้าสำหรับทุกหน้า auth (ธีม Iridescent Fantasy)
 * ---------------------------------------------------------------------------
 * - พื้นหลัง Void Plum + แสงเรืองม่วง/ชมพู/ทอง
 * - การ์ดกรอบทอง (gradient border) + ประกายวิ่งเมื่อ hover (ปิดถ้า reduced motion)
 * - footer ขนาดเล็กธีม iri (ลิขสิทธิ์ + ปีอัตโนมัติ) ท้ายหน้า
 */
export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  return (
    <div className="relative flex flex-1 w-full flex-col overflow-hidden bg-iri-void text-iri-ivory">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-28 left-1/2 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-iri-violet/25 blur-3xl" />
        <div className="absolute -bottom-16 right-0 h-64 w-64 rounded-full bg-iri-rose/20 blur-3xl" />
        <div className="absolute bottom-10 left-0 h-56 w-56 rounded-full bg-iri-gold/10 blur-3xl" />
      </div>

      <main className="relative flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-[520px]">
          <div className="group rounded-[26px] bg-gradient-to-br from-iri-bronze via-iri-gold to-iri-bronze p-px shadow-[0_0_44px_-14px_rgba(212,175,55,0.6)]">
            <div className="relative overflow-hidden rounded-[25px] bg-iri-panel/95 p-6 backdrop-blur sm:p-8">
              <span
                aria-hidden
                className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 transition group-hover:animate-[iri-sheen_1.4s_ease-in-out] group-hover:opacity-100 motion-reduce:hidden"
              />

              <Link
                href="/"
                className="inline-flex items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iri-gold-light/70"
              >
                <span className="grid size-10 place-items-center rounded-xl border border-iri-gold/50 bg-gradient-to-br from-iri-violet/60 via-iri-orchid/40 to-iri-rose/30 font-mono text-sm font-semibold text-iri-champagne">
                  D
                </span>
                <span className="flex flex-col leading-none">
                  <span className="bg-gradient-to-r from-iri-gold-light via-iri-champagne to-iri-rose bg-clip-text text-[12px] font-semibold uppercase tracking-[0.34em] text-transparent">
                    Divaparadises
                  </span>
                  <span className="mt-1 text-[9px] uppercase tracking-[0.28em] text-iri-mist/80">
                    Creative Universe Platform
                  </span>
                </span>
              </Link>

              {title ? (
                <h1 className="mt-6 bg-gradient-to-r from-iri-gold-light via-iri-rose to-iri-violet bg-clip-text text-2xl font-semibold tracking-tight text-transparent sm:text-3xl">
                  {title}
                </h1>
              ) : null}

              {subtitle ? (
                <p className="mt-2 text-sm leading-relaxed text-iri-mist">{subtitle}</p>
              ) : null}

              <div className="mt-6">{children}</div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
