/** Validation ร่วมระหว่าง client และ server (ไม่มี dependency ภายนอก) */

export const PROFILE_LIMITS = {
  displayNameMin: 3,
  displayNameMax: 50,
  avatarUrlMax: 500,
  bioMax: 500,
  countryMax: 100,
} as const;

export type ProfileInput = {
  displayName: string;
  avatarUrl: string | null;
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

export function validateProfileInput(raw: {
  displayName?: unknown;
  avatarUrl?: unknown;
  bio?: unknown;
  country?: unknown;
}): ProfileValidationResult {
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

    avatarUrl = avatarRaw;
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
      bio: bio || null,
      country: country || null,
    },
  };
}
