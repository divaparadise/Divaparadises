"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";

import { EASE_OUT } from "@/components/motion/reveal";
import type { NovelCard } from "@/types/site";

type NovelCoverCardProps = {
  novel: NovelCard;
  /** ลำดับในกริด — ใช้ทำ stagger ตอน reveal */
  index?: number;
};

/** การ์ดปกนิยาย — ใช้ภาพจริงจาก /public/novel-covers + hover zoom/glow */
export function NovelCoverCard({ novel, index = 0 }: NovelCoverCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, delay: index * 0.06, ease: EASE_OUT }}
      whileHover={{ y: -8, transition: { duration: 0.3, ease: EASE_OUT } }}
      className="relative"
    >
      <Link
        href={novel.href}
        className="group relative block overflow-hidden rounded-2xl border border-white/10 bg-surface/40 shadow-[0_20px_45px_-30px_rgba(168,85,247,0.85)] transition-colors duration-300 hover:border-brand/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
      >
        <div className="relative aspect-[3/4] w-full overflow-hidden">
          <Image
            src={novel.cover}
            alt={`Cover of ${novel.title}`}
            fill
            sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 260px"
            className="object-cover transition-transform duration-700 group-hover:scale-[1.06]"
          />

          <span
            aria-hidden
            className="absolute inset-0 bg-gradient-to-t from-ink via-ink/35 to-transparent"
          />
          <span
            aria-hidden
            className="absolute inset-0 bg-gradient-to-br from-brand/25 via-transparent to-accent/20 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />

          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border border-gold/40 bg-ink/70 px-2 py-0.5 text-[10px] text-gold backdrop-blur">
            <span aria-hidden>★</span>
            {novel.rating.toFixed(1)}
          </span>

          <div className="absolute inset-x-0 bottom-0 p-4">
            <p className="text-[9px] uppercase tracking-[0.3em] text-brand-soft">
              {novel.genre}
            </p>
            <h3 className="mt-1 line-clamp-2 text-sm font-semibold leading-snug text-paper">
              {novel.title}
            </h3>
            <p className="mt-1 text-[11px] text-muted">{novel.author}</p>
            <p className="mt-2 translate-y-2 text-[10px] uppercase tracking-[0.25em] text-gold opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
              {novel.chapters} chapters
            </p>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
