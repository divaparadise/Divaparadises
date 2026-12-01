"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

/**
 * MotionProvider — ตั้งค่า Framer Motion ระดับแอป
 * `reducedMotion="user"` จะปิด animation ที่เป็น transform/layout ให้อัตโนมัติ
 * เมื่อผู้ใช้ตั้ง `prefers-reduced-motion` (ไม่ต้อง branch markup ใน component)
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
