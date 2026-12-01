import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

/** ความยาว key ที่ seed ใช้ (64 bytes → hex 128 ตัวอักษร) */
const DEFAULT_KEY_LENGTH = 64;

/**
 * สร้าง hash รูปแบบ `scrypt$<salt-hex>$<hash-hex>` (ใช้ node:crypto เท่านั้น)
 * - รูปแบบเดียวกับที่ seed ใช้ → verifyPassword() ตรวจได้ทันที
 */
export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, DEFAULT_KEY_LENGTH).toString("hex");

  return `scrypt$${salt}$${hash}`;
}

/**
 * ตรวจรหัสผ่านกับ hash รูปแบบ `scrypt$<salt-hex>$<hash-hex>`
 * - ใช้ node:crypto เท่านั้น (ไม่ใช้ bcrypt/argon2)
 * - เทียบด้วย timingSafeEqual เพื่อกัน timing attack
 */
export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split("$");

  if (parts.length !== 3 || parts[0] !== "scrypt") return false;

  const [, salt, hash] = parts;

  if (!salt || !hash) return false;

  try {
    const expected = Buffer.from(hash, "hex");

    if (expected.length === 0) return false;

    const actual = scryptSync(password, salt, expected.length || DEFAULT_KEY_LENGTH);

    return actual.length === expected.length && timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}
