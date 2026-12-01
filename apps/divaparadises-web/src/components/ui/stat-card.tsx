"use client";

import { motion } from "framer-motion";

import { EASE_OUT } from "@/components/motion/reveal";
import type { PlatformStat } from "@/types/site";

type StatCardProps = {
  stat: PlatformStat;
  /** ลำดับในกริด — ใช้ทำ stagger ตอน reveal */
  index?: number;
};

export function StatCard({ stat, index = 0 }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay: index * 0.07, ease: EASE_OUT }}
      whileHover={{ y: -4, transition: { duration: 0.25, ease: EASE_OUT } }}
      className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-transparent p-6 text-center transition-colors duration-300 hover:border-brand/40"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-brand/70 to-transparent opacity-0 transition group-hover:opacity-100"
      />

      <p className="bg-gradient-to-br from-white via-white to-brand-soft bg-clip-text text-3xl font-semibold tracking-tight text-transparent sm:text-4xl">
        {stat.value}
      </p>

      <p className="mt-2 text-[11px] font-medium uppercase tracking-[0.3em] text-paper/80">
        {stat.label}
      </p>

      <p className="mt-1 text-[11px] text-muted/70">{stat.hint}</p>
    </motion.div>
  );
}
