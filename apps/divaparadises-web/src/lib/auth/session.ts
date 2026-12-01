import { createHmac, timingSafeEqual } from "node:crypto";

/** ชื่อ cookie ที่เก็บ session */
export const SESSION_COOKIE = "diva_session";

/** อายุ session 7 วัน (วินาที) */
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

export type SessionPayload = {
  memberId: string;
  email: string;
  role: string;
  /** issued at (unix seconds) */
  iat: number;
  /** expires at (unix seconds) */
  exp: number;
};

function getSecret() {
  const secret = process.env.AUTH_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET is missing or too short (ต้องยาว >= 32 ตัวอักษร)");
  }

  return secret;
}

function sign(payloadPart: string) {
  return createHmac("sha256", getSecret()).update(payloadPart).digest("base64url");
}

/** สร้าง token แบบ stateless: `base64url(payload).base64url(HMAC-SHA256)` */
export function createSessionToken(input: {
  memberId: string;
  email: string;
  role: string;
}) {
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    ...input,
    iat: now,
    exp: now + SESSION_MAX_AGE_SECONDS,
  };
  const payloadPart = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");

  return `${payloadPart}.${sign(payloadPart)}`;
}

/** ตรวจ signature + วันหมดอายุ — คืน null ถ้าไม่ผ่าน */
export function verifySessionToken(token: string | null | undefined): SessionPayload | null {
  if (!token) return null;

  const [payloadPart, signature] = token.split(".");

  if (!payloadPart || !signature) return null;

  const expected = Buffer.from(sign(payloadPart));
  const received = Buffer.from(signature);

  if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(payloadPart, "base64url").toString("utf8"),
    ) as SessionPayload;

    if (!payload.memberId || !payload.email || !payload.role) return null;
    if (typeof payload.exp !== "number" || payload.exp <= Math.floor(Date.now() / 1000)) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}
