import { createAdminClient, createContextClient } from "@supabase/server/core";
import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Supabase server clients — `@supabase/server` v1.10
 * ---------------------------------------------------------------------------
 * แพ็กเกจอ่าน env ให้อัตโนมัติ (ไม่ต้องส่ง url/key เอง):
 *   SUPABASE_URL
 *   SUPABASE_PUBLISHABLE_KEY  (หรือ SUPABASE_PUBLISHABLE_KEYS = JSON หลายคีย์)
 *   SUPABASE_SECRET_KEY       (หรือ SUPABASE_SECRET_KEYS   = JSON หลายคีย์)
 *   SUPABASE_JWKS_URL         (ใช้ตรวจ JWT ของผู้ใช้)
 *
 * ใช้ **ฝั่ง server เท่านั้น** (route handler / server component / server action)
 * ห้าม import ใน client component — `SUPABASE_SECRET_KEY` เป็นความลับระดับ bypass RLS
 *
 * หมายเหตุ: แอปนี้ยังใช้ session ของตัวเอง (HMAC cookie + Prisma/local PostgreSQL)
 * ไฟล์นี้เป็นทางเชื่อมไว้สำหรับงานที่ต้องใช้ Supabase (Storage / Auth / ตารางฝั่ง Supabase)
 */

/** env ครบพอจะสร้าง client ได้หรือไม่ (ไม่เปิดเผยค่า) */
export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.SUPABASE_URL &&
      (process.env.SUPABASE_SECRET_KEY ||
        process.env.SUPABASE_SECRET_KEYS ||
        process.env.SUPABASE_PUBLISHABLE_KEY ||
        process.env.SUPABASE_PUBLISHABLE_KEYS),
  );
}

let adminClient: SupabaseClient | null = null;
let serverClient: SupabaseClient | null = null;

/**
 * client ที่ใช้ **secret key** — ข้าม RLS (ใช้ในงานผู้ดูแล/ระบบเท่านั้น)
 * ต้องอยู่ในโค้ดฝั่ง server และไม่ส่งข้อมูลดิบออกไปโดยไม่ตรวจสิทธิ์
 */
export function getSupabaseAdmin(): SupabaseClient {
  if (!process.env.SUPABASE_SECRET_KEY && !process.env.SUPABASE_SECRET_KEYS) {
    throw new Error(
      "SUPABASE_SECRET_KEY is not set — ตรวจสอบ apps/divaparadises-web/.env",
    );
  }

  adminClient ??= createAdminClient();

  return adminClient;
}

/**
 * client ที่ใช้ **publishable key** — RLS มีผล (เหมาะกับอ่านข้อมูลสาธารณะ)
 */
export function getSupabaseServerClient(): SupabaseClient {
  if (!process.env.SUPABASE_PUBLISHABLE_KEY && !process.env.SUPABASE_PUBLISHABLE_KEYS) {
    throw new Error(
      "SUPABASE_PUBLISHABLE_KEY is not set — ตรวจสอบ apps/divaparadises-web/.env",
    );
  }

  serverClient ??= createContextClient();

  return serverClient;
}
