import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Supabase browser client — ใช้ใน Client Components เท่านั้น
 * ---------------------------------------------------------------------------
 * - อ่าน env ฝั่ง browser: NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
 * - สร้างแบบ lazy singleton เพื่อไม่ให้เกิด client ใหม่ทุก render
 */

let browserClient: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY is not set",
    );
  }

  browserClient ??= createBrowserClient(url, key);

  return browserClient;
}

/**
 * alias สำหรับโค้ดที่ใช้ `createClient()` (เช่น shadcn forms)
 * คืน client เดียวกันกับ getSupabase()
 */
export const createClient = getSupabase;