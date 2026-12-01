import { createHash } from "node:crypto";

import { prisma } from "@/lib/prisma";

/**
 * Rate limiting service — PostgreSQL + Prisma (ไม่มี Redis/บริการภายนอก)
 * ---------------------------------------------------------------------------
 * - ตาราง `rate_limits` มี unique (identifier, action) → 1 counter ต่อคู่
 * - เมื่อ `resetAt` ผ่านไปแล้ว ถือว่า window ใหม่ (counter เริ่มที่ 0)
 * - ไม่เปิดเผยตัวเลข counter/remaining ออก API (ดู RATE_LIMIT_ERROR)
 */

export type RateLimitAction = "LOGIN" | "REGISTER" | "RESEND_VERIFICATION";

export type RateLimitPolicy = {
  /** จำนวนครั้งสูงสุดในหนึ่ง window */
  limit: number;
  /** ความยาว window (มิลลิวินาที) */
  windowMs: number;
};

export const RATE_LIMIT_POLICIES: Record<RateLimitAction, RateLimitPolicy> = {
  LOGIN: { limit: 5, windowMs: 15 * 60 * 1000 }, // 5 ครั้ง / 15 นาที
  REGISTER: { limit: 3, windowMs: 15 * 60 * 1000 }, // 3 ครั้ง / 15 นาที
  RESEND_VERIFICATION: { limit: 3, windowMs: 60 * 60 * 1000 }, // 3 ครั้ง / 1 ชั่วโมง
};

/** ข้อความกลาง — ห้ามบอกจำนวนครั้งที่เหลือ */
export const RATE_LIMIT_ERROR = "Too many attempts. Please try again later.";

/** ข้อความภาษาไทย (บอกเวลารอคร่าว ๆ) — ใช้แสดงบน UI */
export function formatRateLimitMessage(retryAfterSeconds: number): string {
  const minutes = Math.max(1, Math.ceil(retryAfterSeconds / 60));

  return `พยายามหลายครั้งเกินไป กรุณาลองใหม่ในอีก ${minutes} นาที`;
}

export type RateLimitStatus = {
  allowed: boolean;
  /** ใช้ภายในเท่านั้น — ห้ามส่งออก response */
  remaining: number;
  resetAt: Date;
  /** วินาทีที่ต้องรอ (0 เมื่อยังไม่ถูกจำกัด) — ใช้ตั้ง header `Retry-After` */
  retryAfterSeconds: number;
};

/**
 * ดึง IP จาก request (ตามลำดับ): x-forwarded-for → x-real-ip → cf-connecting-ip
 * ถ้าไม่มี header เหล่านี้เลย (เช่นเปิด Next ตรง ๆ บนเครื่อง local)
 * → ใช้ fingerprint จาก user-agent + accept-language แทน "unknown"
 *   เพื่อไม่ให้ผู้ใช้ทุกคนถูกนับรวมเป็น bucket เดียว (เดิม: 5 ครั้งผิด = บล็อกทั้งระบบ)
 */
export function getClientIdentifier(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const firstForwarded = forwardedFor?.split(",")[0]?.trim();
  const realIp = request.headers.get("x-real-ip")?.trim();
  const cfIp = request.headers.get("cf-connecting-ip")?.trim();

  const ip = firstForwarded || realIp || cfIp;

  if (ip) return ip;

  const fingerprint = [
    request.headers.get("user-agent") ?? "no-ua",
    request.headers.get("accept-language") ?? "no-lang",
  ].join("|");

  const hash = createHash("sha256").update(fingerprint).digest("hex").slice(0, 16);

  return `local:${hash}`;
}

function toStatus(
  attempts: number,
  resetAt: Date,
  policy: RateLimitPolicy,
): RateLimitStatus {
  const allowed = attempts < policy.limit;
  const msLeft = resetAt.getTime() - Date.now();

  return {
    allowed,
    remaining: Math.max(0, policy.limit - attempts),
    resetAt,
    retryAfterSeconds: allowed ? 0 : Math.max(1, Math.ceil(msLeft / 1000)),
  };
}

/** ตรวจว่ายังอยู่ในโควตาหรือไม่ (ไม่เขียนข้อมูล) */
export async function checkRateLimit(
  identifier: string,
  action: RateLimitAction,
): Promise<RateLimitStatus> {
  const policy = RATE_LIMIT_POLICIES[action];
  const now = new Date();

  const record = await prisma.rateLimit.findUnique({
    where: { identifier_action: { identifier, action } },
    select: { attempts: true, resetAt: true },
  });

  // ไม่มี record หรือ window หมดอายุแล้ว → อนุญาต
  if (!record || record.resetAt.getTime() <= now.getTime()) {
    return {
      allowed: true,
      remaining: policy.limit,
      resetAt: new Date(now.getTime() + policy.windowMs),
      retryAfterSeconds: 0,
    };
  }

  return toStatus(record.attempts, record.resetAt, policy);
}

/** เพิ่มจำนวนครั้ง (+1) และคืนสถานะล่าสุด */
export async function incrementRateLimit(
  identifier: string,
  action: RateLimitAction,
): Promise<RateLimitStatus> {
  const policy = RATE_LIMIT_POLICIES[action];
  const now = new Date();
  const nextResetAt = new Date(now.getTime() + policy.windowMs);

  const existing = await prisma.rateLimit.findUnique({
    where: { identifier_action: { identifier, action } },
    select: { attempts: true, resetAt: true },
  });

  // ยังไม่มี record → สร้างใหม่ (ถ้าชนกันจาก race ให้ไปอัปเดตต่อ)
  if (!existing) {
    try {
      const created = await prisma.rateLimit.create({
        data: { identifier, action, attempts: 1, resetAt: nextResetAt },
        select: { attempts: true, resetAt: true },
      });

      return toStatus(created.attempts, created.resetAt, policy);
    } catch {
      // unique violation จาก request ที่มาพร้อมกัน → ตกลงไปอัปเดต
    }
  }

  // window หมดอายุแล้ว → เริ่มนับใหม่ที่ 1
  if (!existing || existing.resetAt.getTime() <= now.getTime()) {
    const restarted = await prisma.rateLimit.update({
      where: { identifier_action: { identifier, action } },
      data: { attempts: 1, resetAt: nextResetAt },
      select: { attempts: true, resetAt: true },
    });

    return toStatus(restarted.attempts, restarted.resetAt, policy);
  }

  const updated = await prisma.rateLimit.update({
    where: { identifier_action: { identifier, action } },
    data: { attempts: { increment: 1 } },
    select: { attempts: true, resetAt: true },
  });

  return toStatus(updated.attempts, updated.resetAt, policy);
}

/** ล้าง counter (เช่น login สำเร็จ) */
export async function resetRateLimit(
  identifier: string,
  action: RateLimitAction,
): Promise<void> {
  await prisma.rateLimit.deleteMany({ where: { identifier, action } });
}

/** ลบ record ที่หมดอายุแล้ว — คืนจำนวนที่ลบ */
export async function cleanupExpiredRateLimits(): Promise<number> {
  const result = await prisma.rateLimit.deleteMany({
    where: { resetAt: { lt: new Date() } },
  });

  return result.count;
}

/**
 * ล้าง counter ทั้งหมด — ใช้ตอนทดสอบ/แก้ปัญหา "ถูกบล็อกโดยไม่รู้สาเหตุ"
 * (ไม่ผูกกับ request ใด ๆ — เรียกจากสคริปต์หรือ route ที่ป้องกันแล้วเท่านั้น)
 */
export async function resetAllRateLimits(): Promise<number> {
  const result = await prisma.rateLimit.deleteMany({});

  return result.count;
}
