import type { Config } from "tailwindcss";

/**
 * Tailwind CSS v4 — JS config ของ Divaparadises.com
 * ---------------------------------------------------------------------------
 * Tailwind v4 เป็น "CSS-first": design tokens หลักของโปรเจกต์ประกาศอยู่ใน
 * `src/app/globals.css` ด้วย `@theme { ... }` (สีแบรนด์, keyframes, animation, font)
 * ไฟล์นี้จึงเป็น "ชั้น config เสริม" สำหรับสิ่งที่เขียนใน CSS ไม่สะดวก:
 *   - `theme.extend`  → เพิ่ม/ทับ token บางตัว (ค่าที่ประกาศใน `@theme` จะชนะเสมอ)
 *   - `plugins`       → เรียกใช้ plugin ที่ยังเป็น JS (เช่น @tailwindcss/typography)
 *
 * ไฟล์นี้ถูกโหลดจาก `src/app/tailwind.css` บรรทัด `@config "../../tailwind.config.mts";`
 *
 * สิ่งที่ Tailwind v4 **ไม่รองรับ** ใน JS config (อย่าใส่ ไม่งั้น type error / ไม่ทำงาน):
 *   - `content`     → v4 สแกนไฟล์อัตโนมัติจาก base dir (cwd) ใช้ `@source` ใน CSS แทน
 *   - `safelist`    → ใช้ `@source inline("...")` ใน CSS แทน
 *   - `darkMode`    → ใช้ `@custom-variant dark (&:where(.dark, .dark *));` ใน CSS
 *   - `prefix`, `corePlugins`, `separator`
 *
 * เอกสาร: https://tailwindcss.com/docs/functions-and-directives#config
 */
const config: Config = {
  theme: {
    extend: {
      /* ── ตัวอย่างที่พร้อมใช้ (เปิดเมื่อต้องการ) ───────────────────────────── */

      // ⚠️ สีที่ต้องการ CSS variable (`--color-*`) + opacity modifier ครบ ๆ
      //    ให้ประกาศใน `@theme` ของ `globals.css` — ค่าที่ใส่ใน `theme.extend.colors`
      //    จะถูก inline เป็นค่าสีตรง ๆ (ไม่เกิด `--color-*`) เช่น
      //    colors: { spotlight: "oklch(0.78 0.14 330)" } → `.bg-spotlight{background-color:#e995e2}`
      // colors: {
      //   spotlight: "oklch(0.78 0.14 330)",
      // },

      // ฟอนต์สำหรับหัวข้อ/ปกนิยาย (ค่า font-sans ปัจจุบันมาจาก @theme inline)
      // fontFamily: {
      //   display: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
      // },

      // animation เพิ่มเติม (ต้องประกาศ @keyframes คู่กันใน globals.css)
      // animation: {
      //   "fade-up": "fade-up 0.6s ease-out both",
      // },

      // container กลางหน้าจอ ใช้ร่วมกับ mx-auto
      // container: {
      //   center: true,
      //   padding: "1.25rem",
      //   screens: { "2xl": "1280px" },
      // },
    },
  },

  /* plugin ที่เป็น JS ยังใช้ได้ผ่าน v4 (เปิดใช้แล้วติดตั้งแพ็กเกจก่อน) */
  plugins: [
    // require("@tailwindcss/typography"),   // prose สำหรับหน้านิยาย/บทความ
    // require("@tailwindcss/forms"),        // ฟอร์มของ studio / reader
  ],
};

export default config;
