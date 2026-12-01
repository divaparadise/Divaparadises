import { NextResponse, type NextRequest } from "next/server";

import { buildClearedCookie } from "@/lib/auth/cookie";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth/session";

/**
 * Proxy (Next.js 16 — เดิมชื่อ middleware) : protect `/dashboard/*`
 * - ตรวจ signature ของ session cookie ก่อนเข้า route (เร็ว, ไม่แตะ DB)
 * - หน้า dashboard จะตรวจซ้ำ + query DB อีกชั้น (defense in depth)
 */
export function proxy(request: NextRequest) {
  // /dashboard/profile คือหน้าโปรไฟล์จริงที่ /profile
  if (request.nextUrl.pathname === "/dashboard/profile") {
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
  loginUrl.searchParams.set("from", request.nextUrl.pathname);

  const response = NextResponse.redirect(loginUrl);

  // ล้าง cookie ที่เสีย/หมดอายุออกด้วย
  response.cookies.set(SESSION_COOKIE, "", buildClearedCookie(request));

  return response;
}

export const config = {
  matcher: ["/dashboard/:path*", "/profile/:path*"],
};
