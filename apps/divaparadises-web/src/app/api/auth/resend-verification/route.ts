import { NextResponse } from "next/server";

import {
  VERIFICATION_TOKEN_TTL_MS,
  buildVerificationUrl,
  generateVerificationToken,
  shouldExposeVerificationUrl,
} from "@/lib/auth/verification";
import { prisma } from "@/lib/prisma";
import {
  RATE_LIMIT_ERROR,
  checkRateLimit,
  cleanupExpiredRateLimits,
  formatRateLimitMessage,
  getClientIdentifier,
  incrementRateLimit,
} from "@/lib/security/rate-limit";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let body: { email?: unknown };

  try {
    body = (await request.json()) as { email?: unknown };
  } catch {
    return NextResponse.json(
      { success: false, error: "รูปแบบข้อมูลไม่ถูกต้อง" },
      { status: 400 },
    );
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

  if (!EMAIL_PATTERN.test(email)) {
    return NextResponse.json(
      { success: false, error: "กรุณากรอกอีเมลให้ถูกต้อง" },
      { status: 400 },
    );
  }

  // ── Rate limit (นับเฉพาะครั้งที่ออก token ใหม่ — 3 ครั้ง / 1 ชั่วโมง) ─────
  const identifier = getClientIdentifier(request);
  const limit = await checkRateLimit(identifier, "RESEND_VERIFICATION");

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
    select: { id: true, emailVerified: true },
  });

  // ไม่เปิดเผยว่ามีบัญชีนี้หรือไม่ (anti-enumeration) → ตอบ success เหมือนกัน
  if (!member) {
    return NextResponse.json({
      success: true,
      message: "หากอีเมลนี้มีอยู่ในระบบ เราได้สร้างลิงก์ยืนยันใหม่ให้แล้ว",
    });
  }

  if (member.emailVerified) {
    return NextResponse.json({
      success: true,
      message: "อีเมลนี้ยืนยันแล้ว — สามารถเข้าสู่ระบบได้เลย",
    });
  }

  // invalidate token เดิม + ออกใหม่ (email เป็น unique → มี token เดียวเสมอ)
  const { token, tokenHash } = generateVerificationToken();
  const expiresAt = new Date(Date.now() + VERIFICATION_TOKEN_TTL_MS);

  await prisma.verificationToken.upsert({
    where: { email },
    update: { tokenHash, expiresAt, createdAt: new Date() },
    create: { email, tokenHash, expiresAt },
  });

  const verificationUrl = buildVerificationUrl(token);

  // นับเฉพาะเมื่อออก token ใหม่จริง (อีเมลไม่มีในระบบ / ยืนยันแล้ว = ไม่นับ)
  await incrementRateLimit(identifier, "RESEND_VERIFICATION");

  console.info(`[auth] verification link for ${email}: ${verificationUrl}`);

  return NextResponse.json({
    success: true,
    message: "สร้างลิงก์ยืนยันใหม่แล้ว (มีอายุ 24 ชั่วโมง)",
    ...(shouldExposeVerificationUrl() ? { verificationUrl } : {}),
  });
}
