import { SESSION_MAX_AGE_SECONDS } from "@/lib/auth/session";

/**
 * Cookie options สำหรับ session
 * ---------------------------------------------------------------------------
 * เดิมใช้ `secure: NODE_ENV === "production"` → พังเมื่อรัน `npm run start`
 * แล้วเปิดผ่าน http (LAN IP / Safari บน localhost) เพราะ browser ทิ้ง Secure cookie
 * → login สำเร็จแต่ session หาย เด้งกลับ /login
 *
 * ใหม่: ตัดสินจาก "คำขอนี้มาทาง https หรือไม่"
 *   1) env `COOKIE_SECURE` = "true" | "false" (override สำหรับ deploy จริง)
 *   2) header `x-forwarded-proto` (มีเมื่ออยู่หลัง proxy/Vercel)
 *   3) protocol ของ URL คำขอ
 */

function parseOverride(value: string | undefined): boolean | null {
  if (value === "true") return true;
  if (value === "false") return false;

  return null;
}

/** คำขอนี้มาทาง HTTPS หรือไม่ (ใช้ตัดสิน flag `Secure` ของ cookie) */
export function isSecureRequest(request: Request): boolean {
  const override = parseOverride(process.env.COOKIE_SECURE);

  if (override !== null) return override;

  const forwardedProto = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim()
    .toLowerCase();

  if (forwardedProto) return forwardedProto === "https";

  try {
    return new URL(request.url).protocol === "https:";
  } catch {
    // URL แปลก ๆ → ยึดพฤติกรรมเดิม (production = secure)
    return process.env.NODE_ENV === "production";
  }
}

/** ตั้ง session cookie (login) */
export function buildSessionCookie(request: Request) {
  return {
    httpOnly: true,
    secure: isSecureRequest(request),
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}

/** ล้าง session cookie (logout / cookie เสีย) */
export function buildClearedCookie(request: Request) {
  return {
    httpOnly: true,
    secure: isSecureRequest(request),
    sameSite: "lax" as const,
    path: "/",
    maxAge: 0,
  };
}
