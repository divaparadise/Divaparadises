/**
 * URL policy สำหรับ Content Engine — ใช้ร่วมกันทั้ง validator และ renderer
 * - link: http(s)://, mailto:, relative (/...)
 * - image src: internal storage เท่านั้น (/novel-covers, /novel-assets หรือ Supabase Storage โปรเจกต์)
 */

const HTTP = /^https?:\/\//i;
const MAILTO = /^mailto:/i;
const RELATIVE_INTERNAL = /^\/(?!\/)/; // เริ่มด้วย "/" เดียว (ไม่ใช่ protocol-relative //)

const INTERNAL_IMAGE_PATH = /^\/(novel-covers|novel-assets)\//;
const STORAGE_PUBLIC_HOST =
  /^https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\//i;

export function isAllowedHref(href: string): boolean {
  if (!href) return false;
  const value = href.trim();
  if (value.length > 2048) return false;
  if (/^javascript:/i.test(value)) return false;
  if (/^data:/i.test(value)) return false;
  return HTTP.test(value) || MAILTO.test(value) || RELATIVE_INTERNAL.test(value);
}

export function isAllowedImageSrc(src: string): boolean {
  if (!src) return false;
  const value = src.trim();
  return INTERNAL_IMAGE_PATH.test(value) || STORAGE_PUBLIC_HOST.test(value);
}

export function sanitizeHref(href: string | null | undefined): string | undefined {
  if (!href) return undefined;
  return isAllowedHref(href) ? href.trim() : undefined;
}

export function sanitizeImageSrc(src: string | null | undefined): string | undefined {
  if (!src) return undefined;
  return isAllowedImageSrc(src) ? src.trim() : undefined;
}
