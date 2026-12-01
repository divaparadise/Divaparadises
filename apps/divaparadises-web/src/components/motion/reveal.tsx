"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

/** easing แบบ cinematic (fast out, soft landing) ใช้ร่วมกันทั้งโปรเจกต์ */
export const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

type RevealProps = {
  children: ReactNode;
  /** ลำดับในกลุ่ม — ใช้คำนวณ stagger อัตโนมัติ (0.08s ต่อลำดับ) */
  index?: number;
  /** delay เพิ่มเติม (วินาที) */
  delay?: number;
  /** ระยะเลื่อนขึ้นตอนเริ่มต้น (px) */
  offset?: number;
  className?: string;
};

/**
 * Reveal — fade + slide up เมื่อ element เลื่อนเข้ามาใน viewport (เล่นครั้งเดียว)
 * การลด motion สำหรับผู้ใช้ที่ตั้ง `prefers-reduced-motion` จัดการที่ `<MotionProvider>`
 */
export function Reveal({
  children,
  index = 0,
  delay = 0,
  offset = 24,
  className,
}: RevealProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: offset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.55, delay: delay + index * 0.08, ease: EASE_OUT }}
    >
      {children}
    </motion.div>
  );
}
