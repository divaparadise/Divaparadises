"use client";

import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type Variants,
} from "framer-motion";
import { useRef, type PointerEvent as ReactPointerEvent } from "react";

import { EASE_OUT } from "@/components/motion/reveal";
import { CosmicBackgroundLayer } from "@/components/three/cosmic-background-lazy";
import { ButtonLink } from "@/components/ui/button-link";
import { heroContent } from "@/lib/site-content";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** orchestration ของเนื้อหา hero (Framer Motion variants) */
const contentVariants: Variants = {
  hidden: {},
  show: { transition: { delayChildren: 0.45, staggerChildren: 0.11 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.75, ease: EASE_OUT } },
};

const STAR_FIELD = {
  backgroundImage: [
    "radial-gradient(circle at 18% 22%, rgba(255,255,255,0.55) 0 1px, transparent 1.6px)",
    "radial-gradient(circle at 72% 64%, rgba(255,255,255,0.35) 0 1px, transparent 1.6px)",
    "radial-gradient(circle at 44% 82%, rgba(255,255,255,0.28) 0 1px, transparent 1.6px)",
  ].join(","),
  backgroundSize: "220px 220px, 340px 340px, 160px 160px",
};

/**
 * Cinematic Hero — DIVAPARADISES
 * ---------------------------------------------------------------------------
 * ระยะที่ 1 (GSAP timeline)      : entrance ของ halo + title, ambient aurora, lens sweep
 * ระยะที่ 2 (GSAP ScrollTrigger) : pin hero แล้ว scrub ฉากตาม scroll (desktop + no-reduced-motion)
 * Framer Motion                  : stagger ของเนื้อหา + mouse parallax ของวงโคจร
 *
 * หมายเหตุ LCP: `h1` ไม่ถูกทำให้ opacity/clip เป็น 0 — GSAP ขยับแค่ transform
 * เพื่อให้ข้อความถูก paint ตั้งแต่เฟรมแรก (ไม่ทำให้ LCP ช้า)
 */
export function HeroBanner() {
  const heroRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();

  // ── mouse parallax ของวงโคจร ─────────────────────────────────────────────
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const ringSpring = { stiffness: 120, damping: 20, mass: 0.4 };
  const ringX = useSpring(useTransform(pointerX, [-1, 1], [-22, 22]), ringSpring);
  const ringY = useSpring(useTransform(pointerY, [-1, 1], [-16, 16]), ringSpring);

  // ── GSAP timeline (entrance + ambient) ───────────────────────────────────
  useGSAP(
    () => {
      const q = gsap.utils.selector(heroRef);
      const mm = gsap.matchMedia();

      // เคารพ prefers-reduced-motion โดยไม่ต้อง branch markup
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

        tl.from(
          q("[data-hero-halo]"),
          { scale: 0.86, opacity: 0, duration: 1.8 },
          0,
        ).from(
          q("[data-hero-title]"),
          { yPercent: 18, scale: 0.985, duration: 1.4 },
          0.1,
        );

        // aurora ลอยช้า ๆ แบบ ambient
        gsap.to(q("[data-hero-aurora]"), {
          xPercent: 8,
          yPercent: -6,
          scale: 1.12,
          rotate: 6,
          duration: 10,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
          stagger: 0.9,
        });

        // แสงกวาดผ่าน hero เป็นจังหวะ (lens sweep)
        gsap.fromTo(
          q("[data-hero-sheen]"),
          { xPercent: -160, opacity: 0 },
          {
            xPercent: 420,
            opacity: 1,
            duration: 2.2,
            ease: "power2.inOut",
            repeat: -1,
            repeatDelay: 5.5,
          },
        );
      });

      // ── ระยะที่ 2: scroll-scrubbed cinematic sequence (pin hero) ────────────
      // เปิดเฉพาะ desktop และผู้ใช้ไม่ได้ตั้ง prefers-reduced-motion
      // (บนมือถือปล่อยให้ hero เลื่อนปกติ เพื่อเลี่ยงปัญหา address bar / performance)
      mm.add(
        {
          isDesktop: "(min-width: 768px)",
          reduceMotion: "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          const conditions = context.conditions ?? {};
          if (!conditions.isDesktop || conditions.reduceMotion) return;

          const scrub = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: heroRef.current,
              start: "top top",
              end: "+=140%",
              scrub: 0.8,
              pin: true,
              pinSpacing: true,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });

          scrub
            .to(
              q("[data-hero-badge]"),
              { yPercent: -140, opacity: 0, ease: "power1.in" },
              0,
            )
            .to(
              q("[data-hero-sub]"),
              { yPercent: -70, opacity: 0, ease: "power1.in" },
              0.05,
            )
            .to(
              q("[data-hero-highlights]"),
              { yPercent: -50, opacity: 0, ease: "power1.in" },
              0.1,
            )
            .to(
              q("[data-hero-cta]"),
              { yPercent: -40, opacity: 0, ease: "power1.in" },
              0.15,
            )
            .to(q("[data-hero-title]"), { scale: 1.14, yPercent: -16, opacity: 0.12 }, 0)
            .to(q("[data-hero-rings]"), { scale: 1.6, rotate: 35, opacity: 0.22 }, 0)
            .to(q("[data-hero-stars]"), { yPercent: 24, opacity: 0.28 }, 0)
            .to(q("[data-hero-aurora]"), { scale: 1.3, yPercent: -10 }, 0)
            .to(q("[data-hero-sheen]"), { opacity: 0.95 }, 0)
            .to(q("[data-hero-content]"), { yPercent: -6 }, 0);

          // ตำแหน่ง pin ต้อง refresh หลังฟอนต์/รูปโหลดเสร็จ
          if (document.fonts) {
            void document.fonts.ready.then(() => ScrollTrigger.refresh());
          }
        },
      );

      return () => mm.revert();
    },
    { scope: heroRef },
  );

  function handlePointerMove(event: ReactPointerEvent<HTMLElement>) {
    if (reduceMotion) return;

    const bounds = event.currentTarget.getBoundingClientRect();
    pointerX.set(((event.clientX - bounds.left) / bounds.width) * 2 - 1);
    pointerY.set(((event.clientY - bounds.top) / bounds.height) * 2 - 1);
  }

  function handlePointerLeave() {
    pointerX.set(0);
    pointerY.set(0);
  }

  return (
    <section
      ref={heroRef}
      id="top"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative isolate overflow-hidden"
    >
      <div aria-hidden className="absolute inset-0 -z-10">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 90% 60% at 50% 6%, rgba(88,28,135,0.55), transparent 70%), radial-gradient(ellipse 70% 50% at 10% 42%, rgba(219,39,119,0.22), transparent 65%), radial-gradient(ellipse 60% 45% at 90% 28%, rgba(56,189,248,0.16), transparent 65%)",
          }}
        />

        <div data-hero-halo className="absolute inset-0">
          <div
            data-hero-aurora
            className="absolute left-[6%] top-[10%] size-[44vw] max-h-[560px] max-w-[560px] rounded-full bg-brand/25 blur-[120px]"
          />
          <div
            data-hero-aurora
            className="absolute right-[4%] top-[22%] size-[38vw] max-h-[480px] max-w-[480px] rounded-full bg-accent/20 blur-[120px]"
          />
          <div
            data-hero-aurora
            className="absolute bottom-[4%] left-1/2 size-[42vw] max-h-[520px] max-w-[520px] -translate-x-1/2 rounded-full bg-indigo-500/20 blur-[130px]"
          />
        </div>

        <div data-hero-stars className="absolute inset-0">
          <div className="absolute inset-0 opacity-80" style={STAR_FIELD} />
        </div>

        {/* 3D cosmic background — lazy-loaded (three/drei ไม่อยู่ใน initial bundle) */}
        <CosmicBackgroundLayer className="pointer-events-none absolute inset-0 opacity-70 [mask-image:radial-gradient(ellipse_at_center,black_32%,transparent_78%)]" />

        <div data-hero-rings className="absolute inset-0">
          <motion.div
            className="absolute inset-0"
            style={reduceMotion ? undefined : { x: ringX, y: ringY }}
          >
            <div className="absolute left-1/2 top-[46%] -translate-x-1/2 -translate-y-1/2">
              <div className="relative size-[min(88vw,720px)]">
                <div className="absolute inset-0 rounded-full border border-white/10" />
                <div className="absolute inset-[6%] rounded-full border border-dashed border-brand/25 motion-safe:animate-orbit" />
                <div className="absolute inset-[18%] rounded-full border border-white/10" />
                <div className="absolute inset-[26%] rounded-full border border-dashed border-accent/20 [animation-direction:reverse] motion-safe:animate-orbit" />
                <div className="absolute inset-[32%] rounded-full bg-gradient-to-br from-brand/30 via-accent/20 to-transparent blur-2xl motion-safe:animate-glow" />
                <div className="absolute left-1/2 top-1/2 size-24 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/30 blur-3xl motion-safe:animate-glow" />
              </div>
            </div>
          </motion.div>
        </div>

        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-ink via-ink/80 to-transparent" />
      </div>

      <div
        data-hero-content
        className="relative mx-auto flex min-h-[88svh] w-full max-w-7xl flex-col items-center justify-center px-5 pb-24 pt-20 text-center sm:px-8 sm:pb-32"
      >
        <span
          aria-hidden
          data-hero-sheen
          className="pointer-events-none absolute inset-y-0 left-0 w-[34%] -skew-x-12 bg-gradient-to-r from-transparent via-white/10 to-transparent blur-2xl"
        />

        <motion.div
          variants={contentVariants}
          initial="hidden"
          animate="show"
          className="relative flex w-full flex-col items-center"
        >
          <motion.span
            data-hero-badge
            variants={itemVariants}
            className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-[10px] uppercase tracking-[0.4em] text-brand-soft backdrop-blur"
          >
            <span className="size-1.5 rounded-full bg-gold motion-safe:animate-pulse" />
            {heroContent.badge}
          </motion.span>

          <h1
            data-hero-title
            className="mt-8 bg-gradient-to-b from-white via-white/90 to-white/35 bg-clip-text text-[clamp(2.6rem,9vw,6.5rem)] font-semibold uppercase leading-[0.95] tracking-[0.08em] text-transparent drop-shadow-[0_0_60px_rgba(168,85,247,0.35)]"
          >
            {heroContent.title}
          </h1>

          <motion.p
            data-hero-sub
            variants={itemVariants}
            className="mt-6 max-w-2xl text-balance text-sm leading-relaxed text-muted sm:text-base"
          >
            {heroContent.subtitle}
          </motion.p>

          <motion.ul
            data-hero-highlights
            variants={itemVariants}
            className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[10px] uppercase tracking-[0.3em] text-muted/80"
          >
            {heroContent.highlights.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span className="size-1 rounded-full bg-brand" />
                {item}
              </li>
            ))}
          </motion.ul>

          <motion.div
            data-hero-cta
            variants={itemVariants}
            className="mt-10 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center"
          >
            {heroContent.actions.map((action) => (
              <ButtonLink
                key={action.label}
                href={action.href}
                variant={action.variant}
                size="lg"
                className="w-full sm:w-auto"
              >
                {action.label}
              </ButtonLink>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
