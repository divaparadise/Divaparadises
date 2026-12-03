/**
 * Client-side image helpers — ตรวจชนิดไฟล์จาก magic bytes และย่อภาพเป็น WebP
 * ---------------------------------------------------------------------------
 * ใช้เฉพาะฝั่ง browser (File / canvas / createImageBitmap)
 * - magic byte = ตรวจ "เนื้อไฟล์จริง" ไม่เชื่อ Content-Type ที่อาจปลอม
 * - ย่อภาพด้วย canvas → WebP (quality 0.85) เพื่อลดขนาดก่อนอัปโหลด
 */

export type ImageKind = "avatar" | "cover";

export const IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export type AllowedImageMime = (typeof IMAGE_MIME_TYPES)[number];

export const IMAGE_LIMITS: Record<ImageKind, { maxBytes: number; maxDimension: number }> = {
  avatar: { maxBytes: 5 * 1024 * 1024, maxDimension: 512 },
  cover: { maxBytes: 10 * 1024 * 1024, maxDimension: 1920 },
};

/** ขนาดสูงสุด (bytes) ของแต่ละชนิด — ตรงกับ bucket policy */
export function getMaxBytes(kind: ImageKind): number {
  return IMAGE_LIMITS[kind].maxBytes;
}

export function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

  return `${Math.round(bytes / 1024)} KB`;
}

/** ตรวจชนิดไฟล์จาก magic bytes (JPEG / PNG / WebP เท่านั้น) */
export function detectImageType(bytes: Uint8Array): AllowedImageMime | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }

  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }

  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 && // R
    bytes[1] === 0x49 && // I
    bytes[2] === 0x46 && // F
    bytes[3] === 0x46 && // F
    bytes[8] === 0x57 && // W
    bytes[9] === 0x45 && // E
    bytes[10] === 0x42 && // B
    bytes[11] === 0x50 // P
  ) {
    return "image/webp";
  }

  return null;
}

/** อ่าน 16 bytes แรกของไฟล์เพื่อตรวจ magic byte */
export async function readMagicBytes(file: File): Promise<Uint8Array> {
  const buffer = await file.slice(0, 16).arrayBuffer();

  return new Uint8Array(buffer);
}

/** ผลลัพธ์การเตรียมภาพ (หลัง validate + ย่อ) */
export type PreparedImage = {
  blob: Blob;
  width: number;
  height: number;
  sourceType: AllowedImageMime;
};

export type PrepareImageResult =
  | { ok: true; value: PreparedImage }
  | { ok: false; error: string };

const MAX_DIMENSION_HINT: Record<ImageKind, string> = {
  avatar: "512×512 px",
  cover: "1920×1080 px",
};

/**
 * ตรวจ + ย่อภาพให้พร้อมอัปโหลด
 * - ขนาดไฟล์ต้องไม่เกินลิมิตของ bucket (ตรวจที่ต้นฉบับ)
 * - ชนิดไฟล์ต้องเป็น jpeg/png/webp (ทั้ง MIME และ magic bytes)
 * - ย่อให้ด้านยาวสุดไม่เกิน maxDimension แล้วแปลงเป็น WebP
 */
export async function prepareImage(file: File, kind: ImageKind): Promise<PrepareImageResult> {
  const limit = IMAGE_LIMITS[kind];

  if (file.size === 0) {
    return { ok: false, error: "ไฟล์ว่างเปล่า กรุณาเลือกไฟล์ใหม่" };
  }

  if (file.size > limit.maxBytes) {
    return {
      ok: false,
      error: `ไฟล์ใหญ่เกินไป (${formatBytes(file.size)}) — สูงสุด ${formatBytes(limit.maxBytes)}`,
    };
  }

  const magic = detectImageType(await readMagicBytes(file));

  if (!magic) {
    return { ok: false, error: "ชนิดไฟล์ไม่รองรับ — ใช้ JPG, PNG หรือ WEBP เท่านั้น" };
  }

  if (file.type && !IMAGE_MIME_TYPES.includes(file.type as AllowedImageMime)) {
    return { ok: false, error: "ชนิดไฟล์ไม่ตรงกับเนื้อหาไฟล์ (MIME mismatch)" };
  }

  const bitmap = await loadBitmap(file);

  if (!bitmap) {
    return { ok: false, error: "อ่านภาพไม่สำเร็จ กรุณาเลือกไฟล์ใหม่" };
  }

  const scale = Math.min(1, limit.maxDimension / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");

  if (!context) {
    return { ok: false, error: "เบราว์เซอร์ไม่รองรับการประมวลผลภาพ" };
  }

  context.drawImage(bitmap.source, 0, 0, width, height);

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob((result) => resolve(result), "image/webp", 0.85);
  });

  if (!blob) {
    return { ok: false, error: "แปลงภาพเป็น WebP ไม่สำเร็จ" };
  }

  if (blob.size > limit.maxBytes) {
    return {
      ok: false,
      error: `ภาพหลังแปลงยังใหญ่เกิน ${formatBytes(limit.maxBytes)} — ลองใช้ภาพที่เล็กลง`,
    };
  }

  return { ok: true, value: { blob, width, height, sourceType: magic } };
}

type LoadedBitmap = { source: CanvasImageSource; width: number; height: number };

async function loadBitmap(file: File): Promise<LoadedBitmap | null> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);

      return { source: bitmap, width: bitmap.width, height: bitmap.height };
    } catch {
      // fallback ไปใช้ <img> ด้านล่าง
    }
  }

  const url = URL.createObjectURL(file);

  try {
    const image = await new Promise<HTMLImageElement | null>((resolve) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => resolve(null);
      element.src = url;
    });

    if (!image) return null;

    return { source: image, width: image.naturalWidth, height: image.naturalHeight };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export const IMAGE_HINTS: Record<ImageKind, { maxLabel: string; dimension: string; field: string }> = {
  avatar: { maxLabel: "5 MB", dimension: MAX_DIMENSION_HINT.avatar, field: "Avatar" },
  cover: { maxLabel: "10 MB", dimension: MAX_DIMENSION_HINT.cover, field: "Cover" },
};

