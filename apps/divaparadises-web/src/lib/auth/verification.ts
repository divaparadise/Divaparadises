import { createHash, randomBytes } from "node:crypto";

import { prisma } from "@/lib/prisma";

/** อายุ token = 24 ชั่วโมง */
export const VERIFICATION_TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

export type VerifyEmailStatus = "success" | "already" | "invalid" | "expired";

export function isDevelopment() {
  return process.env.NODE_ENV !== "production";
}

/**
 * Phase 3.3 ยังไม่ส่งอีเมลจริง → อนุญาตให้ expose verificationUrl ได้
 * เมื่อ development หรือเมื่อเปิด flag `AUTH_EXPOSE_VERIFICATION_URL=true`
 * (ห้ามเปิดใน production จริงเมื่อต่อ email provider แล้ว)
 */
export function shouldExposeVerificationUrl() {
  return isDevelopment() || process.env.AUTH_EXPOSE_VERIFICATION_URL === "true";
}

/** plaintext token → SHA-256 hex (ใช้เก็บใน DB เท่านั้น) */
export function hashVerificationToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

/** สุ่ม token 32 bytes (cryptographically secure) + hash สำหรับเก็บ */
export function generateVerificationToken() {
  const token = randomBytes(32).toString("base64url");

  return { token, tokenHash: hashVerificationToken(token) };
}

/** ลิงก์สำหรับ dev mode (ไม่ส่งอีเมลจริงในเฟสนี้) */
export function buildVerificationUrl(token: string) {
  return `/verify-email?token=${encodeURIComponent(token)}`;
}

/**
 * สร้าง token ใหม่สำหรับอีเมลนี้ — แทนที่ token เดิมเสมอ
 * (`email` เป็น unique → มี active token ได้ครั้งละ 1)
 */
export async function createVerificationToken(email: string) {
  const { token, tokenHash } = generateVerificationToken();
  const expiresAt = new Date(Date.now() + VERIFICATION_TOKEN_TTL_MS);

  await prisma.verificationToken.upsert({
    where: { email },
    update: { tokenHash, expiresAt, createdAt: new Date() },
    create: { email, tokenHash, expiresAt },
  });

  return { token, expiresAt };
}

/**
 * ยืนยันอีเมลจาก plaintext token
 * - ไม่พบ token / hash ไม่ตรง → invalid
 * - หมดอายุ → ลบทิ้งแล้วคืน expired
 * - ยืนยันแล้ว → already (ลบ token ที่ค้าง)
 * - สำเร็จ → set emailVerified/emailVerifiedAt + ลบ token
 */
export async function verifyEmailToken(
  token: string,
): Promise<{ status: VerifyEmailStatus; email?: string }> {
  const tokenHash = hashVerificationToken(token);

  const record = await prisma.verificationToken.findUnique({
    where: { tokenHash },
    select: { email: true, expiresAt: true },
  });

  if (!record) {
    return { status: "invalid" };
  }

  if (record.expiresAt.getTime() <= Date.now()) {
    await prisma.verificationToken.deleteMany({ where: { email: record.email } });
    return { status: "expired", email: record.email };
  }

  const member = await prisma.member.findUnique({
    where: { email: record.email },
    select: { id: true, emailVerified: true },
  });

  if (!member) {
    await prisma.verificationToken.deleteMany({ where: { email: record.email } });
    return { status: "invalid" };
  }

  if (member.emailVerified) {
    await prisma.verificationToken.deleteMany({ where: { email: record.email } });
    return { status: "already", email: record.email };
  }

  await prisma.$transaction([
    prisma.member.update({
      where: { id: member.id },
      data: { emailVerified: true, emailVerifiedAt: new Date() },
    }),
    prisma.verificationToken.deleteMany({ where: { email: record.email } }),
  ]);

  return { status: "success", email: record.email };
}
