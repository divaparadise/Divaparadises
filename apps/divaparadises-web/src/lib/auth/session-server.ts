import { cookies } from "next/headers";

import {
  SESSION_COOKIE,
  verifySessionToken,
  type SessionPayload,
} from "@/lib/auth/session";

/**
 * Server-only helpers (ใช้ `next/headers` จึงห้าม import ใน proxy.ts)
 * - proxy.ts ใช้ `verifySessionToken` จาก `@/lib/auth/session` โดยตรง
 * - cookie options อยู่ที่ `@/lib/auth/cookie` (ตัดสิน Secure จาก protocol ของคำขอ)
 */

/** อ่าน + ตรวจ session จาก cookie (server component / route handler) */
export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies();

  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}
