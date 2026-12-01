import { NextResponse } from "next/server";

import { hashPassword } from "@/lib/auth/password";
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
const USERNAME_PATTERN = /^[a-z0-9_]{3,20}$/;
const PHONE_PATTERN = /^\+?[0-9][0-9\s-]{5,18}$/;
const GENDERS = new Set(["MALE", "FEMALE", "OTHER", "UNDISCLOSED"]);
const COUNTRY_PATTERN = /^[A-Z]{2,3}$/;
const MEMBER_CODE_PREFIX = "USR-";
const MEMBER_CODE_PADDING = 6;
const MAX_CODE_ATTEMPTS = 5;

type RegisterBody = {
  displayName?: unknown;
  username?: unknown;
  email?: unknown;
  phoneNumber?: unknown;
  gender?: unknown;
  country?: unknown;
  password?: unknown;
  confirmPassword?: unknown;
};

function fail(error: string, status: number) {
  return NextResponse.json({ success: false, error }, { status });
}

/** ดึงชื่อ field ที่ชน unique (P2002) แบบ normalize: `member_code` → `membercode` */
function uniqueTarget(error: unknown): string {
  const candidate = error as { code?: string; meta?: { target?: unknown } };

  if (candidate?.code !== "P2002") return "";

  const target = candidate.meta?.target;
  const raw = Array.isArray(target) ? target.join(",") : String(target ?? "");

  return raw.replace(/_/g, "").toLowerCase();
}

/** สร้างรหัสสมาชิกแบบลำดับ: USR-000001, USR-000002, … */
async function generateMemberCode(): Promise<string> {
  const last = await prisma.member.findFirst({
    where: { memberCode: { startsWith: MEMBER_CODE_PREFIX } },
    orderBy: { memberCode: "desc" },
    select: { memberCode: true },
  });

  const lastNumber = last
    ? Number.parseInt(last.memberCode.slice(MEMBER_CODE_PREFIX.length), 10)
    : 0;

  const next = Number.isFinite(lastNumber) ? lastNumber + 1 : 1;

  return `${MEMBER_CODE_PREFIX}${String(next).padStart(MEMBER_CODE_PADDING, "0")}`;
}

export async function POST(request: Request) {
  let body: RegisterBody;

  try {
    body = (await request.json()) as RegisterBody;
  } catch {
    return fail("รูปแบบข้อมูลไม่ถูกต้อง", 400);
  }

  const displayName =
    typeof body.displayName === "string" ? body.displayName.trim() : "";
  const username =
    typeof body.username === "string" ? body.username.trim().toLowerCase() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const phoneNumber =
    typeof body.phoneNumber === "string" ? body.phoneNumber.trim() : "";
  const gender = typeof body.gender === "string" ? body.gender.trim().toUpperCase() : "";
  const country = typeof body.country === "string" ? body.country.trim().toUpperCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const confirmPassword =
    typeof body.confirmPassword === "string" ? body.confirmPassword : "";

  // ── Validation ───────────────────────────────────────────────────────────
  if (!displayName || !username || !email || !password || !confirmPassword) {
    return fail("กรุณากรอกข้อมูลให้ครบทุกช่อง", 400);
  }

  if (displayName.length < 3 || displayName.length > 50) {
    return fail("ชื่อที่แสดงต้องยาว 3–50 ตัวอักษร", 400);
  }

  if (!USERNAME_PATTERN.test(username)) {
    return fail("Username ใช้ a-z, 0-9, _ ยาว 3–20 ตัวอักษร", 400);
  }

  if (phoneNumber && !PHONE_PATTERN.test(phoneNumber)) {
    return fail("กรุณากรอกเบอร์โทรให้ถูกต้อง", 400);
  }

  if (gender && !GENDERS.has(gender)) {
    return fail("ค่า gender ไม่ถูกต้อง", 400);
  }

  if (country && !COUNTRY_PATTERN.test(country)) {
    return fail("ค่า country ไม่ถูกต้อง (ใช้รหัส 2–3 ตัวอักษร เช่น TH, US)", 400);
  }

  if (!EMAIL_PATTERN.test(email)) {
    return fail("กรุณากรอกอีเมลให้ถูกต้อง", 400);
  }

  if (password.length < 8) {
    return fail("รหัสผ่านต้องยาวอย่างน้อย 8 ตัวอักษร", 400);
  }

  if (password.length > 100) {
    return fail("รหัสผ่านต้องไม่เกิน 100 ตัวอักษร", 400);
  }

  if (password !== confirmPassword) {
    return fail("รหัสผ่านยืนยันไม่ตรงกัน", 400);
  }

  // ── Rate limit (นับเฉพาะที่สมัครสำเร็จจริง — 3 บัญชี / 15 นาที) ──────────
  // เดิมนับทุกความพยายาม (รวม 409 อีเมลซ้ำ / validation ผิด) → ผู้ใช้ทดสอบ
  // แค่ 3 ครั้งก็ถูกบล็อก 15 นาที ทั้งที่ยังไม่ได้สร้างบัญชีเลย
  const identifier = getClientIdentifier(request);
  const limit = await checkRateLimit(identifier, "REGISTER");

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

  // ── Role + email uniqueness ──────────────────────────────────────────────
  const memberRole = await prisma.role.findUnique({
    where: { name: "MEMBER" },
    select: { id: true },
  });

  if (!memberRole) {
    return fail("ไม่พบ role MEMBER ในระบบ", 500);
  }

  const existing = await prisma.member.findUnique({
    where: { email },
    select: { id: true },
  });

  if (existing) {
    return fail("อีเมลนี้ถูกใช้งานแล้ว", 409);
  }

  const existingUsername = await prisma.profile.findUnique({
    where: { username },
    select: { id: true },
  });

  if (existingUsername) {
    return fail("Username นี้ถูกใช้งานแล้ว", 409);
  }

  const passwordHash = hashPassword(password);
  const { token, tokenHash } = generateVerificationToken();
  const tokenExpiresAt = new Date(Date.now() + VERIFICATION_TOKEN_TTL_MS);

  // ── Create Member + Profile + Wallet + VerificationToken (atomic) ────────
  for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS; attempt += 1) {
    const memberCode = await generateMemberCode();

    try {
      await prisma.$transaction(async (tx) => {
        const member = await tx.member.create({
          data: {
            memberCode,
            email,
            passwordHash,
            roleId: memberRole.id,
            status: "ACTIVE",
          },
          select: { id: true },
        });

        await tx.profile.create({
          data: {
            memberId: member.id,
            displayName,
            username,
            phoneNumber: phoneNumber || null,
            gender: gender || null,
            country: country || null,
          },
        });

        await tx.wallet.create({
          data: { memberId: member.id, balance: 0, currency: "USD" },
        });

        // invalidate token เดิม (ถ้ามี) แล้วออกใหม่ — เก็บเฉพาะ hash
        await tx.verificationToken.upsert({
          where: { email },
          update: { tokenHash, expiresAt: tokenExpiresAt, createdAt: new Date() },
          create: { email, tokenHash, expiresAt: tokenExpiresAt },
        });
      });

      const verificationUrl = buildVerificationUrl(token);

      // นับเฉพาะครั้งที่สร้างบัญชีสำเร็จ (ไม่นับ 409/validation ที่ล้มเหลว)
      await incrementRateLimit(identifier, "REGISTER");

      // Phase 3.3 ยังไม่มี email provider → ลิงก์ยืนยันต้องหาได้จาก server log เสมอ
      console.info(`[auth] verification link for ${email}: ${verificationUrl}`);

      return NextResponse.json({
        success: true,
        // ส่งกลับ client เฉพาะ development หรือเมื่อเปิด AUTH_EXPOSE_VERIFICATION_URL
        ...(shouldExposeVerificationUrl() ? { verificationUrl } : {}),
      });
    } catch (error) {
      const target = uniqueTarget(error);

      // รหัสสมาชิกชนกัน (race) → ลองใหม่
      if (target.includes("membercode")) continue;

      // อีเมลชนกัน (race ระหว่าง check กับ create)
      if (target.includes("email")) {
        return fail("อีเมลนี้ถูกใช้งานแล้ว", 409);
      }

      // username ชนกัน (race)
      if (target.includes("username")) {
        return fail("Username นี้ถูกใช้งานแล้ว", 409);
      }

      console.error("[register] failed:", error);
      return fail("ไม่สามารถสร้างบัญชีได้ กรุณาลองใหม่อีกครั้ง", 500);
    }
  }

  return fail("ไม่สามารถสร้างรหัสสมาชิกได้ กรุณาลองใหม่อีกครั้ง", 500);
}
