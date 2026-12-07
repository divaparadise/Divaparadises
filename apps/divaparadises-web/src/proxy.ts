import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { updateSession } from "@/lib/middleware";

/** รีเฟรช session ของ Supabase และคืน claims (ถ้ามี) พร้อม response ที่ต้อง return */
async function refreshSupabaseSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet) => {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  const { data } = await supabase.auth.getClaims();

  return { claims: data?.claims, response: supabaseResponse };
}

/**
 * Proxy (Next.js 16 — เดิมชื่อ middleware)
 *
 * 1) `/auth/*`, `/protected` → `updateSession` (Supabase) รีเฟรช session
 * 2) `/dashboard/*`, `/profile/*` → ตรวจ **Supabase session** เป็นตัวหลัก
 *    ถ้าไม่มี → redirect ไป `/auth/login` พร้อม `?from=` เพื่อกลับมาต่อหลังล็อกอิน
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");

  if (pathname === "/protected" || pathname.startsWith("/auth/")) {
    // หน้าตั้งรหัสผ่านใหม่ต้องมี session จากลิงก์ recovery เท่านั้น
    if (pathname === "/auth/update-password") {
      const { claims, response } = await refreshSupabaseSession(request);

      if (!claims) {
        return NextResponse.redirect(new URL("/auth/forgot-password", request.url), 307);
      }

      return response;
    }

    return updateSession(request);
  }

  // /dashboard/profile คือหน้าโปรไฟล์จริงที่ /profile
  if (pathname === "/dashboard/profile") {
    return NextResponse.redirect(new URL("/profile", request.url));
  }

  const { claims, response } = await refreshSupabaseSession(request);

  if (isAdminRoute) {
    if (!claims) {
      const loginUrl = new URL("/auth/login", request.url);
      loginUrl.searchParams.set("from", pathname);

      const redirectResponse = NextResponse.redirect(loginUrl);
      response.cookies.getAll().forEach((cookie) => redirectResponse.cookies.set(cookie));
      return redirectResponse;
    }

    // หน้า admin ห้าม cache สาธารณะ
    response.headers.set("Cache-Control", "private, no-store, max-age=0");
    return response;
  }

  if (claims) return response;

  const loginUrl = new URL("/auth/login", request.url);
  loginUrl.searchParams.set("from", pathname);

  const redirectResponse = NextResponse.redirect(loginUrl);

  // คง cookie ที่เพิ่ง refresh ไว้ (กัน session หลุด)
  response.cookies.getAll().forEach((cookie) => redirectResponse.cookies.set(cookie));

  return redirectResponse;
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/profile/:path*",
    "/admin/:path*",
    // Supabase password auth
    "/auth/:path*",
    "/protected",
  ],
};
