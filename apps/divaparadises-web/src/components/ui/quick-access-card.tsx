"use client";

import Link from "next/link";
import type { ComponentType, PointerEvent, SVGProps } from "react";
import { useRef } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";

import { EASE_OUT } from "@/components/motion/reveal";
import {
  ArrowRightIcon,
  BookIcon,
  MusicIcon,
  UsersIcon,
  WalletIcon,
} from "@/components/ui/icons";
import type { QuickAccessIconKey, QuickAccessItem } from "@/types/site";

const ICONS: Record<
  QuickAccessIconKey,
  ComponentType<SVGProps<SVGSVGElement>>
> = {
  music: MusicIcon,
  novels: BookIcon,
  community: UsersIcon,
  wallet: WalletIcon,
};

/** องศาการเอียงสูงสุดเมื่อชี้เมาส์ (3D tilt) */
const MAX_TILT = 8;

type QuickAccessCardProps = {
  item: QuickAccessItem;
  /** ลำดับในกริด — ใช้ทำ stagger ตอน reveal */
  index?: number;
};

export function QuickAccessCard({ item, index = 0 }: QuickAccessCardProps) {
  const reduceMotion = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const Icon = ICONS[item.id];

  // ตำแหน่ง pointer (หน่วย %) ใช้ทั้ง tilt และ spotlight
  const pointerX = useMotionValue(50);
  const pointerY = useMotionValue(50);

  const rotateX = useSpring(
    useTransform(pointerY, [0, 100], [MAX_TILT, -MAX_TILT]),
    { stiffness: 240, damping: 22 },
  );
  const rotateY = useSpring(
    useTransform(pointerX, [0, 100], [-MAX_TILT, MAX_TILT]),
    { stiffness: 240, damping: 22 },
  );
  const spotlight = useMotionTemplate`radial-gradient(240px circle at ${pointerX}% ${pointerY}%, rgba(255,255,255,0.18), transparent 72%)`;

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (reduceMotion) return;

    const bounds = cardRef.current?.getBoundingClientRect();
    if (!bounds) return;

    pointerX.set(((event.clientX - bounds.left) / bounds.width) * 100);
    pointerY.set(((event.clientY - bounds.top) / bounds.height) * 100);
  }

  function resetPointer() {
    pointerX.set(50);
    pointerY.set(50);
  }

  return (
    <motion.div
      ref={cardRef}
      className="h-full [transform-style:preserve-3d]"
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, delay: index * 0.08, ease: EASE_OUT }}
      whileHover={{ y: -6, transition: { duration: 0.25, ease: EASE_OUT } }}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
    >
      <Link
        href={item.href}
        className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-surface/40 p-6 transition-colors duration-300 hover:border-brand/45 hover:bg-surface/80 hover:shadow-[0_30px_60px_-30px_rgba(168,85,247,0.65)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
      >
        <span
          aria-hidden
          className={`absolute inset-0 bg-gradient-to-br ${item.accent} opacity-0 transition duration-300 group-hover:opacity-100`}
        />
        <span
          aria-hidden
          className="absolute -right-10 -top-10 size-28 rounded-full bg-white/5 blur-2xl transition duration-300 group-hover:bg-brand/25"
        />

        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ backgroundImage: spotlight }}
        />

        <span className="relative flex items-center justify-between">
          <span className="grid size-12 place-items-center rounded-xl border border-white/10 bg-white/5 text-brand-soft transition duration-300 group-hover:scale-105 group-hover:text-gold">
            <Icon className="size-6" />
          </span>

          <ArrowRightIcon className="size-4 -translate-x-1 text-muted opacity-0 transition duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
        </span>

        <h3 className="relative mt-6 text-lg font-semibold text-paper">
          {item.title}
        </h3>

        <p className="relative mt-2 text-sm leading-relaxed text-muted">
          {item.description}
        </p>
      </Link>
    </motion.div>
  );
}
