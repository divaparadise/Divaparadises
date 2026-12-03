import { parseStorageUrl, type StorageBucket } from "@/lib/profile/validation";
import { getSupabase } from "@/lib/supabase/client";

import type { ImageKind } from "./image";

/**
 * อัปโหลด/ลบไฟล์โปรไฟล์กับ Supabase Storage (browser → Storage ตรง)
 * ---------------------------------------------------------------------------
 * - path: `{auth.uid()}/avatar-{uuid}.webp` หรือ `{auth.uid()}/cover-{uuid}.webp`
 * - RLS ของ bucket บังคับให้เขียนได้เฉพาะโฟลเดอร์ของผู้ใช้เอง
 * - `upsert: false` → ไม่เขียนทับไฟล์เดิม (ชื่อไฟล์ใหม่ทุกครั้ง)
 */

export const BUCKET_FOR_KIND: Record<ImageKind, StorageBucket> = {
  avatar: "avatars",
  cover: "covers",
};

export type UploadResult = { ok: true; url: string } | { ok: false; error: string };

function mapUploadError(message: string): string {
  const lower = message.toLowerCase();

  if (lower.includes("exceeded the maximum allowed size")) return "ไฟล์ใหญ่เกินขนาดที่ระบบอนุญาต";
  if (lower.includes("mime type") && lower.includes("not supported")) {
    return "ชนิดไฟล์ไม่รองรับ — ใช้ JPG, PNG หรือ WEBP เท่านั้น";
  }
  if (lower.includes("row-level security")) return "ไม่มีสิทธิ์อัปโหลดไฟล์นี้";
  if (lower.includes("duplicate") || lower.includes("already exists")) {
    return "ไฟล์ซ้ำ กรุณาลองใหม่อีกครั้ง";
  }
  if (lower.includes("jwt") || lower.includes("not authenticated")) {
    return "เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่";
  }

  return message || "อัปโหลดไม่สำเร็จ กรุณาลองใหม่";
}

export async function uploadProfileImage(
  kind: ImageKind,
  userId: string,
  blob: Blob,
): Promise<UploadResult> {
  const bucket = BUCKET_FOR_KIND[kind];
  const path = `${userId}/${kind}-${crypto.randomUUID()}.webp`;

  try {
    const supabase = getSupabase();

    const { error } = await supabase.storage.from(bucket).upload(path, blob, {
      contentType: "image/webp",
      cacheControl: "3600",
      upsert: false,
    });

    if (error) {
      return { ok: false, error: mapUploadError(error.message) };
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(path);

    if (!data?.publicUrl) {
      return { ok: false, error: "ไม่ได้รับ URL ของไฟล์ที่อัปโหลด" };
    }

    return { ok: true, url: data.publicUrl };
  } catch (error) {
    return {
      ok: false,
      error: mapUploadError(error instanceof Error ? error.message : ""),
    };
  }
}

/**
 * ลบไฟล์เดิมแบบ best-effort (ไม่โยน error ออกไป)
 * - รับเฉพาะ URL ที่เป็น Storage ของโปรเจกต์นี้เท่านั้น
 * - ใช้หลังบันทึกโปรไฟล์สำเร็จ (กันกรณีผู้ใช้กดยกเลิก)
 */
export async function deleteProfileImage(url: string | null | undefined): Promise<boolean> {
  if (!url) return false;

  const parsed = parseStorageUrl(url);

  if (!parsed) return false;

  try {
    const supabase = getSupabase();
    const { error } = await supabase.storage.from(parsed.bucket).remove([parsed.path]);

    return !error;
  } catch {
    return false;
  }
}
