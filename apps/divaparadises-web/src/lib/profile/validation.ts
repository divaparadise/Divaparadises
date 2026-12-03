/** Validation ร่วมระหว่าง client และ server (ไม่มี dependency ภายนอก) */

export const PROFILE_LIMITS = {
  displayNameMin: 3,
  displayNameMax: 50,
  avatarUrlMax: 500,
  coverUrlMax: 500,
  bioMax: 500,
  countryMax: 100,
} as const;

/* -------------------------------------------------------------------------- */
/* Storage URL validation (ใช้ร่วม client + server)                            */
/* -------------------------------------------------------------------------- */

export type StorageBucket = "avatars" | "covers";

/** host ของ Supabase Storage ของโปรเจกต์นี้ (อ่านจาก env ที่ inline ได้ฝั่ง client) */
export function getStorageHost(): string | null {
  const raw = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (!raw) return null;

  try {
    return new URL(raw).host;
  } catch {
    return null;
  }
}

/**
 * แปลง public URL ของ Supabase Storage → { bucket, path }
 * - รับเฉพาะ https + host ของโปรเจกต์ + path `/storage/v1/object/public/{avatars|covers}/…`
 * - ปฏิเสธ `..`, path ว่าง, และ bucket อื่น
 */
export function parseStorageUrl(url: string): { bucket: StorageBucket; path: string } | null {
  const host = getStorageHost();

  if (!host) return null;

  let parsed: URL;

  try {
    parsed = new URL(url);
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:") return null;
  if (parsed.host !== host) return null;

  const match = parsed.pathname.match(/^\/storage\/v1\/object\/public\/(avatars|covers)\/(.+)$/);

  if (!match) return null;

  const bucket = match[1] as StorageBucket;

  let path: string;

  try {
    path = decodeURIComponent(match[2]);
  } catch {
    return null;
  }

  if (!path || path.startsWith("/") || path.includes("..")) return null;

  return { bucket, path };
}

/** URL ต้องเป็นไฟล์ของผู้ใช้คนนี้ ใน bucket ที่กำหนดเท่านั้น */
export function isOwnStorageUrl(url: string, userId: string, bucket: StorageBucket): boolean {
  const parsed = parseStorageUrl(url);

  if (!parsed) return false;
  if (parsed.bucket !== bucket) return false;

  return parsed.path.startsWith(`${userId}/`);
}

export type ProfileInput = {
  displayName: string;
  avatarUrl: string | null;
  coverUrl: string | null;
  bio: string | null;
  country: string | null;
};

export type ProfileValidationResult =
  | { ok: true; value: ProfileInput }
  | { ok: false; error: string };

export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);

    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

/** แปลง URL ที่ผ่าน validation แล้วเป็นค่า background-image ที่ปลอดภัยต่อ CSS */
export function toSafeBackgroundUrl(url: string): string {
  return `url("${url.replace(/["\\]/g, "")}")`;
}

function asTrimmedString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function validateProfileInput(
  raw: {
    displayName?: unknown;
    avatarUrl?: unknown;
    coverUrl?: unknown;
    bio?: unknown;
    country?: unknown;
  },
  options: { userId?: string } = {},
): ProfileValidationResult {
  const displayName = asTrimmedString(raw.displayName);

  if (!displayName) {
    return { ok: false, error: "กรุณากรอกชื่อที่แสดง" };
  }

  if (displayName.length < PROFILE_LIMITS.displayNameMin) {
    return {
      ok: false,
      error: `ชื่อที่แสดงต้องยาวอย่างน้อย ${PROFILE_LIMITS.displayNameMin} ตัวอักษร`,
    };
  }

  if (displayName.length > PROFILE_LIMITS.displayNameMax) {
    return {
      ok: false,
      error: `ชื่อที่แสดงต้องไม่เกิน ${PROFILE_LIMITS.displayNameMax} ตัวอักษร`,
    };
  }

  const avatarRaw = asTrimmedString(raw.avatarUrl);
  let avatarUrl: string | null = null;

  if (avatarRaw) {
    if (avatarRaw.length > PROFILE_LIMITS.avatarUrlMax) {
      return {
        ok: false,
        error: `URL รูปโปรไฟล์ต้องไม่เกิน ${PROFILE_LIMITS.avatarUrlMax} ตัวอักษร`,
      };
    }

    if (!isHttpUrl(avatarRaw)) {
      return {
        ok: false,
        error: "URL รูปโปรไฟล์ไม่ถูกต้อง (ต้องขึ้นต้นด้วย http:// หรือ https://)",
      };
    }

    if (options.userId && !isOwnStorageUrl(avatarRaw, options.userId, "avatars")) {
      return {
        ok: false,
        error: "รูปโปรไฟล์ต้องอัปโหลดผ่านระบบของ DIVAPARADISES เท่านั้น",
      };
    }

    avatarUrl = avatarRaw;
  }

  const coverRaw = asTrimmedString(raw.coverUrl);
  let coverUrl: string | null = null;

  if (coverRaw) {
    if (coverRaw.length > PROFILE_LIMITS.coverUrlMax) {
      return {
        ok: false,
        error: `URL ภาพปกต้องไม่เกิน ${PROFILE_LIMITS.coverUrlMax} ตัวอักษร`,
      };
    }

    if (!isHttpUrl(coverRaw)) {
      return { ok: false, error: "URL ภาพปกไม่ถูกต้อง (ต้องขึ้นต้นด้วย http:// หรือ https://)" };
    }

    if (options.userId && !isOwnStorageUrl(coverRaw, options.userId, "covers")) {
      return { ok: false, error: "ภาพปกต้องอัปโหลดผ่านระบบของ DIVAPARADISES เท่านั้น" };
    }

    coverUrl = coverRaw;
  }

  const bio = asTrimmedString(raw.bio);

  if (bio.length > PROFILE_LIMITS.bioMax) {
    return { ok: false, error: `bio ต้องไม่เกิน ${PROFILE_LIMITS.bioMax} ตัวอักษร` };
  }

  const country = asTrimmedString(raw.country);

  if (country.length > PROFILE_LIMITS.countryMax) {
    return { ok: false, error: `ประเทศต้องไม่เกิน ${PROFILE_LIMITS.countryMax} ตัวอักษร` };
  }

  return {
    ok: true,
    value: {
      displayName,
      avatarUrl,
      coverUrl,
      bio: bio || null,
      country: country || null,
    },
  };
}
