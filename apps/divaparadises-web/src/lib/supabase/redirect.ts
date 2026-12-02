/**
 * ตรวจ path สำหรับ `next` / `redirectTo` — กัน open redirect
 * ---------------------------------------------------------------------------
 * - ต้องเป็น path ภายในเว็บเท่านั้น (ขึ้นต้นด้วย `/` และมี 1 slash เดียว)
 * - กัน `//evil.com`, `/\evil.com`, `http://…`, `javascript:…`
 */
export const DEFAULT_REDIRECT = "/dashboard";

export function safeNextPath(
  path: unknown,
  fallback = DEFAULT_REDIRECT,
  origin?: string,
): string {
  if (typeof path !== "string" || !path.startsWith("/")) return fallback;

  // กัน protocol-relative (`//evil.com`) และ backslash (`/\evil.com`)
  if (path.startsWith("//") || path.startsWith("/\\")) return fallback;

  const currentOrigin =
    origin ?? (typeof window !== "undefined" ? window.location.origin : undefined);

  if (!currentOrigin) return path;

  try {
    const url = new URL(path, currentOrigin);

    if (url.origin !== currentOrigin) return fallback;

    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}

/** alias สำหรับโค้ดเดิมที่ใช้ safeRedirectTarget */
export const safeRedirectTarget = safeNextPath;