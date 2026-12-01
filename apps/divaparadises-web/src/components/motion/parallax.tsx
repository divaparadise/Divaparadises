"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { useRef, type ReactNode } from "react";

type ParallaxProps = {
  children: ReactNode;
  /**
   * ระยะเลื่อน (px) — ค่าบวก = เคลื่อนตามทิศ scroll (ช้ากว่าหน้า),
   * ค่าลบ = เคลื่อนสวนทาง (ดูเร็ว/ลอยขึ้น)
   */
  distance?: number;
  /**
   * `self` = อ้างตำแหน่งของ element เอง (การ์ด/ภาพใน section)
   * `page` = อ้างการ scroll ของหน้า (hero / พื้นหลังเต็มจอ)
   */
  mode?: "self" | "page";
  /** ช่วง scroll ที่ใช้ตอน `mode="page"` (px) */
  range?: number;
  className?: string;
};

/**
 * Parallax — เลื่อน element ตาม scroll ด้วย Framer Motion (`useScroll` + `useTransform`)
 * ใช้ spring เพื่อให้การเคลื่อนไหวไม่กระตุก และปิดอัตโนมัติเมื่อ `prefers-reduced-motion`
 */
export function Parallax({
  children,
  distance = 60,
  mode = "self",
  range = 720,
  className,
}: ParallaxProps) {
  const targetRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ["start end", "end start"],
  });
  const { scrollY } = useScroll();

  const selfY = useTransform(scrollYProgress, [0, 1], [distance, -distance]);
  const pageY = useTransform(scrollY, [0, range], [0, distance]);
  const y = useSpring(mode === "page" ? pageY : selfY, {
    stiffness: 140,
    damping: 30,
    mass: 0.35,
  });

  return (
    <motion.div
      ref={targetRef}
      className={className}
      style={reduceMotion ? undefined : { y }}
    >
      {children}
    </motion.div>
  );
}
