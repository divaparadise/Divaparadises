import { NextResponse, type NextRequest } from "next/server";

import { buildClearedCookie } from "@/lib/auth/cookie";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth/session";
import { updateSession } from "@/lib/middleware";

/**
 * Proxy (Next.js 16 — เดิมชื่อ middleware)
 *
 * 1) เส้นทาง Supabase password auth (`/auth/*`, `/protected`) → ฝากให้
 *    `updateSession` (จาก `@/lib/middleware`) รีเฟรช session และกัน `/protected`
 * 2) เส้นทางเดิมของแอป (`/dashboard/*`, `/profile/*`) → ตรวจ session cookie แบบเดิม
 *    (HMAC-SHA256 + Prisma) **ไม่เปลี่ยนแปลง** เพื่อไม่ให้ระบบ auth เดิมเสียหาย
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // --- Supabase auth (เพิ่มใหม่ แยกจาก auth เดิม) ---
  if (pathname === "/protected" || pathname.startsWith("/auth/")) {
    return updateSession(request);
  }

  // --- ระบบ auth เดิมของโปรเจกต์ (คงไว้ตามเดิม) ---
  // /dashboard/profile คือหน้าโปรไฟล์จริงที่ /profile
  if (pathname === "/dashboard/profile") {
    return NextResponse.redirect(new URL("/profile", request.url));
  }

  let isValid = false;

  try {
    isValid = verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value) !== null;
  } catch {
    isValid = false;
  }

  if (isValid) {
    return NextResponse.next();
  }

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("from", pathname);

  const response = NextResponse.redirect(loginUrl);

  // ล้าง cookie ที่เสีย/หมดอายุออกด้วย
  response.cookies.set(SESSION_COOKIE, "", buildClearedCookie(request));

  return response;
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/profile/:path*",
    // Supabase password auth
    "/auth/:path*",
    "/protected",
  ],
};
