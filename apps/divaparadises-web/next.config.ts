import { existsSync } from "node:fs";
import path from "node:path";

import { config as parseDotenv } from "dotenv";
import type { NextConfig } from "next";

/**
 * โหลด env จาก root `.env.local` ของ monorepo เป็น "fallback"
 * ---------------------------------------------------------------------------
 * Next.js อ่าน env เฉพาะโฟลเดอร์แอป (apps/divaparadises-web: .env.local → .env)
 * แต่ credential จริงของผู้ใช้เก็บไว้ที่ root `E:\Divaparadises\.env.local`
 *
 * หลักการ:
 * - **ไม่ทับค่า** ที่โหลดมาจากโฟลเดอร์แอปแล้ว (`override: false` แบบ manual)
 * - จำกัดเฉพาะคีย์ที่แอปใช้จริง (whitelist) — ไม่ดึง secret อื่นเข้ามาโดยไม่จำเป็น
 * - ถ้าไม่มีไฟล์ (เช่นบน Vercel ที่ใช้ Environment Variables) จะข้ามอย่างปลอดภัย
 */
const ROOT_ENV_FALLBACK_KEYS = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "SUPABASE_URL",
  "SUPABASE_PUBLISHABLE_KEY",
  "SUPABASE_SECRET_KEY",
] as const;

function loadRootEnvFallback() {
  const candidates = [
    // root ของ monorepo — ที่เก็บ credential จริง (ตัวหลัก)
    path.resolve(process.cwd(), "../../.env.local"),
    path.resolve(process.cwd(), "../../.env"),
    // เผื่อกรณีวางไฟล์ระดับ apps/ หรือรันจาก root
    path.resolve(process.cwd(), "../.env.local"),
    path.resolve(process.cwd(), "../.env"),
  ];

  const rootEnvPath = candidates.find((candidate) => existsSync(candidate));

  if (!rootEnvPath) return;

  // parse เท่านั้น (ยังไม่เขียนลง process.env) เพื่อคุมว่า key ไหนถูกใช้
  const parsed = parseDotenv({
    path: rootEnvPath,
    override: false,
    processEnv: {},
    quiet: true,
  }).parsed;

  if (!parsed) return;

  for (const key of ROOT_ENV_FALLBACK_KEYS) {
    const value = parsed[key];

    if (value && !process.env[key]) process.env[key] = value;
  }
}

loadRootEnvFallback();

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  images: {
    // Next 16: ต้องประกาศ quality ที่อนุญาตก่อน ไม่งั้น request จะได้ 400
    qualities: [72, 75, 90],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
      },
    },
  },
};

export default nextConfig;
