import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Supabase browser client — ใช้ **publishable (anon) key** เท่านั้น
 * ---------------------------------------------------------------------------
 * - อ่าน env ฝั่ง client ให้อัตโนมัติ:
 *     NEXT_PUBLIC_SUPABASE_URL
 *     NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
 * - ห้าม import ไฟล์นี้ใน server component เพราะจะสร้าง client ฝั่ง browser
 *   บน server (ให้ใช้ `@/lib/server` แทน)
 * - สร้างแบบ lazy (singleton) เพื่อไม่ให้เกิด client ซ้ำทุก render
 */

let browserClient: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY is not set — ตรวจสอบ apps/divaparadises-web/.env",
    );
  }

  browserClient ??= createBrowserClient(url, key);

  return browserClient;
}