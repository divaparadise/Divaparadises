"use client";

import { motion } from "framer-motion";
import Image from "next/image";

import { EASE_OUT } from "@/components/motion/reveal";
import type { GiftItem } from "@/types/site";

type GiftChipProps = {
  gift: GiftItem;
  /** ลำดับในกริด — ใช้ทำ stagger ตอน reveal */
  index?: number;
};

/** ปุ่มของขวัญ — ใช้ภาพ 3D จาก /public/gifts */
export function GiftChip({ gift, index = 0 }: GiftChipProps) {
  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 20, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, delay: index * 0.05, ease: EASE_OUT }}
      whileHover={{
        y: -8,
        scale: 1.03,
        transition: { duration: 0.25, ease: EASE_OUT },
      }}
      className={`group relative flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-center transition duration-300 hover:border-gold/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/60 ${gift.glow}`}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-b from-white/10 to-transparent opacity-0 transition duration-300 group-hover:opacity-100"
      />

      <span className="relative size-16 overflow-hidden rounded-xl">
        <Image
          src={gift.icon}
          alt={gift.name}
          fill
          sizes="96px"
          className="object-contain transition-transform duration-500 group-hover:scale-110"
        />
      </span>

      <span className="relative text-xs font-medium text-paper">{gift.name}</span>

      <span className="relative inline-flex items-center gap-1 text-[11px] text-gold">
        <span aria-hidden>◆</span>
        {gift.price}
      </span>
    </motion.button>
  );
}
