import { NextResponse } from "next/server";

import { SESSION_COOKIE } from "@/lib/auth/session";
import { buildClearedCookie } from "@/lib/auth/cookie";

/** ล้าง session cookie แล้วพากลับไปหน้า /login */
function logout(request: Request) {
  const response = NextResponse.redirect(new URL("/login", request.url), 303);

  response.cookies.set(SESSION_COOKIE, "", buildClearedCookie(request));

  return response;
}

export async function POST(request: Request) {
  return logout(request);
}

/** เผื่อใช้เป็นลิงก์/logout แบบ GET (sameSite=lax ยังกัน cross-site POST ได้) */
export async function GET(request: Request) {
  return logout(request);
}
