"use client";

import { usePathname } from "next/navigation";

import { Footer } from "@/components/layout/footer";
import { platformFooterDefault, platformFooterRules } from "@/lib/site-content";
import type { PlatformFooterRule } from "@/types/site";

/** หา rule แรกที่ตรงกับ pathname (เฉพาะเจาะจง → ทั่วไป) */
function resolveFooterRule(pathname: string): PlatformFooterRule {
  for (const rule of platformFooterRules) {
    const isMatch = rule.exact
      ? pathname === rule.match
      : pathname === rule.match || pathname.startsWith(`${rule.match}/`);

    if (isMatch) {
      return rule;
    }
  }

  return platformFooterDefault;
}

/**
 * PlatformFooter — จุดติดตั้ง Footer ระดับแพลตฟอร์ม
 * ---------------------------------------------------------------------------
 * mount ครั้งเดียวใน `src/app/layout.tsx` → ทุกหน้าได้ footer อัตโนมัติ
 * รูปแบบ/ธีม/ระยะขอบเลือกจาก `platformFooterRules` ใน `src/lib/site-content.ts`
 *   /              → full   (Cosmic)
 *   /auth/**       → compact (Iridescent)
 *   /dashboard/**  → compact + เยื้องขวา sidebar
 *   อื่น ๆ         → compact (Cosmic)  ← ค่าเริ่มต้น
 * ไม่ต้องประกาศ <Footer /> ในหน้าไหนอีก (กัน footer ซ้ำ/หลุดหน้า)
 */
export function PlatformFooter() {
  const pathname = usePathname() || "/";
  const rule = resolveFooterRule(pathname);

  return <Footer variant={rule.variant} tone={rule.tone} className={rule.className} />;
}
