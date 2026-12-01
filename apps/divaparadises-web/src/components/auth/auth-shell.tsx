import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Auth shell — Split Screen (แบบ Leonardo.AI)
 * ---------------------------------------------------------------------------
 * - Desktop (≥lg): แผง auth กว้าง ~420px ด้านซ้าย + hero เต็มพื้นที่ด้านขวา
 * - Mobile: hero ย่อเป็นแบนเนอร์ภาพด้านบน แล้วตามด้วยแผง auth เต็มความกว้าง
 *
 * Hero ใช้วิดีโอ `Star.mp4` (muted/loop) + poster เพื่อไม่ให้จอว่างระหว่างโหลด
 */

const PILLARS = ["Fantasy", "Music", "Novel", "Creator", "AI Universe"];

function HeroMedia({ priority = false }: { priority?: boolean }) {
  return (
    <>
      <video
        className="absolute inset-0 size-full object-cover"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster="/gifts/scene-01.jpg"
        aria-hidden
      >
        <source src="/video/gif/Star.mp4" type="video/mp4" />
      </video>

      {/* overlay: มืดด้านซ้าย + ม่วงเรืองแสง + เงาด้านล่าง */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(5,4,11,0.92) 0%, rgba(5,4,11,0.35) 45%, rgba(5,4,11,0.15) 100%), radial-gradient(ellipse 70% 55% at 25% 20%, rgba(124,58,237,0.42), transparent 70%), linear-gradient(0deg, rgba(5,4,11,0.95) 0%, transparent 55%)",
        }}
      />

      {priority ? null : null}
    </>
  );
}

function HeroCopy({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={
        compact
          ? "absolute inset-0 flex flex-col justify-end gap-2 p-5"
          : "absolute inset-0 flex flex-col justify-end gap-5 p-10 xl:p-14"
      }
    >
      <p className="text-[10px] uppercase tracking-[0.5em] text-brand-soft">
        Divine Multiverse
      </p>

      <h2
        className={
          compact
            ? "text-xl font-semibold tracking-tight text-paper"
            : "max-w-md text-3xl font-semibold leading-tight tracking-tight text-paper xl:text-4xl"
        }
      >
        ประตูสู่จักรวาลของนักสร้างสรรค์
      </h2>

      {compact ? null : (
        <p className="max-w-sm text-sm leading-relaxed text-paper/70">
          อ่านนิยาย ฟังเพลง สร้างงานด้วย AI และพบนักสร้างสรรค์จากทุกจักรวาล — ทั้งหมดอยู่ในที่เดียว
        </p>
      )}

      <ul className="flex flex-wrap gap-2">
        {PILLARS.map((item) => (
          <li
            key={item}
            className="rounded-full border border-white/20 bg-white/5 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-paper/80 backdrop-blur-sm"
          >
            {item}
          </li>
        ))}
      </ul>

      {compact ? null : (
        <p className="text-[11px] uppercase tracking-[0.3em] text-paper/40">
          Cinematic Fantasy · Aurora · Particles
        </p>
      )}
    </div>
  );
}

/** โลโก้ + tagline ใช้ร่วมกันทั้ง login/register */
export function AuthBrand() {
  return (
    <Link href="/" className="group inline-flex items-center gap-3">
      <span className="grid size-10 place-items-center rounded-xl border border-brand/40 bg-gradient-to-br from-brand/40 via-accent/25 to-transparent font-mono text-sm font-semibold text-gold transition group-hover:border-brand/70">
        D
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-[12px] font-semibold uppercase tracking-[0.34em] text-paper">
          Divaparadises
        </span>
        <span className="mt-1 text-[9px] uppercase tracking-[0.28em] text-muted">
          Creative Universe Platform
        </span>
      </span>
    </Link>
  );
}

type AuthShellProps = {
  children: ReactNode;
  /** แสดงใต้โลโก้ (เช่นหัวข้อหน้า) */
  heading?: ReactNode;
};

export function AuthShell({ children, heading }: AuthShellProps) {
  return (
    <main className="relative min-h-dvh bg-ink text-paper lg:grid lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
      {/* mobile hero */}
      <div className="relative h-48 overflow-hidden border-b border-line lg:hidden">
        <Image
          src="/gifts/scene-01.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(0deg, rgba(5,4,11,0.95) 0%, rgba(5,4,11,0.3) 60%, rgba(5,4,11,0.6) 100%), radial-gradient(ellipse 70% 60% at 20% 20%, rgba(124,58,237,0.4), transparent 70%)",
          }}
        />
        <HeroCopy compact />
      </div>

      {/* auth panel */}
      <section className="flex flex-col justify-between gap-10 bg-ink-soft px-6 py-8 sm:px-10 lg:min-h-dvh lg:border-r lg:border-line">
        <div className="flex flex-col gap-8">
          <AuthBrand />
          {heading}
          {children}
        </div>

        <footer className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-muted/70">
          <Link href="/support" className="transition hover:text-paper">
            Need Help?
          </Link>
          <Link href="/terms" className="transition hover:text-paper">
            Terms
          </Link>
          <Link href="/privacy" className="transition hover:text-paper">
            Privacy
          </Link>
          <span className="ml-auto text-muted/40">© Divaparadises.com</span>
        </footer>
      </section>

      {/* desktop hero */}
      <aside className="relative hidden overflow-hidden lg:block">
        <HeroMedia />
        <HeroCopy />
      </aside>
    </main>
  );
}
