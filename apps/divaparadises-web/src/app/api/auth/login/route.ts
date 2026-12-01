import { NextResponse } from "next/server";

import { buildSessionCookie } from "@/lib/auth/cookie";
import { verifyPassword } from "@/lib/auth/password";
import { SESSION_COOKIE, createSessionToken } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import {
  RATE_LIMIT_ERROR,
  checkRateLimit,
  cleanupExpiredRateLimits,
  formatRateLimitMessage,
  getClientIdentifier,
  incrementRateLimit,
  resetRateLimit,
} from "@/lib/security/rate-limit";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type LoginBody = {
  email?: unknown;
  password?: unknown;
};

export async function POST(request: Request) {
  let body: LoginBody;

  try {
    body = (await request.json()) as LoginBody;
  } catch {
    return NextResponse.json(
      { success: false, error: "รูปแบบข้อมูลไม่ถูกต้อง" },
      { status: 400 },
    );
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!EMAIL_PATTERN.test(email)) {
    return NextResponse.json(
      { success: false, error: "กรุณากรอกอีเมลให้ถูกต้อง" },
      { status: 400 },
    );
  }

  if (password.length === 0) {
    return NextResponse.json(
      { success: false, error: "กรุณากรอกรหัสผ่าน" },
      { status: 400 },
    );
  }

  // ── Rate limit (ตรวจก่อนตรวจรหัสผ่าน) ───────────────────────────────────
  const identifier = getClientIdentifier(request);
  const limit = await checkRateLimit(identifier, "LOGIN");

  if (!limit.allowed) {
    await cleanupExpiredRateLimits();

    return NextResponse.json(
      {
        success: false,
        error: RATE_LIMIT_ERROR,
        message: formatRateLimitMessage(limit.retryAfterSeconds),
        code: "RATE_LIMITED",
      },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      },
    );
  }

  const member = await prisma.member.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      passwordHash: true,
      status: true,
      emailVerified: true,
      role: { select: { name: true } },
    },
  });

  // ใช้ข้อความเดียวกันทั้ง "ไม่พบผู้ใช้" และ "รหัสผ่านผิด" เพื่อกัน user enumeration
  const INVALID_CREDENTIALS = "อีเมลหรือรหัสผ่านไม่ถูกต้อง";

  if (!member || !verifyPassword(password, member.passwordHash)) {
    await incrementRateLimit(identifier, "LOGIN");

    return NextResponse.json(
      { success: false, error: INVALID_CREDENTIALS },
      { status: 401 },
    );
  }

  if (member.status !== "ACTIVE") {
    return NextResponse.json(
      { success: false, error: "บัญชีนี้ถูกระงับการใช้งาน" },
      { status: 403 },
    );
  }

  // ต้องยืนยันอีเมลก่อนจึงจะเข้าสู่ระบบได้
  if (!member.emailVerified) {
    return NextResponse.json(
      {
        success: false,
        error: "Please verify your email first.",
        code: "EMAIL_NOT_VERIFIED",
      },
      { status: 403 },
    );
  }

  // login สำเร็จ → ล้าง counter ของ IP นี้
  await resetRateLimit(identifier, "LOGIN");

  const token = createSessionToken({
    memberId: member.id,
    email: member.email,
    role: member.role.name,
  });

  const response = NextResponse.json({
    success: true,
    member: {
      id: member.id,
      email: member.email,
      role: member.role.name,
    },
  });

  response.cookies.set(SESSION_COOKIE, token, buildSessionCookie(request));

  return response;
}
