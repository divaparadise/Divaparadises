"use client";

import { ImagePlus, Loader2, Trash2, UploadCloud } from "lucide-react";
import { useRef, useState, type ChangeEvent } from "react";

import { isHttpUrl, toSafeBackgroundUrl } from "@/lib/profile/validation";
import { IMAGE_HINTS, formatBytes, getMaxBytes, prepareImage, type ImageKind } from "@/lib/storage/image";
import { uploadProfileImage } from "@/lib/storage/uploads";

type ImageUploaderProps = {
  kind: ImageKind;
  userId: string;
  /** URL ปัจจุบัน (ว่าง = ไม่มีรูป) */
  value: string;
  onChange: (nextUrl: string) => void;
  disabled?: boolean;
};

type Status = "idle" | "preparing" | "uploading";

const LABEL_CLASS = "text-[11px] uppercase tracking-[0.3em] text-muted";
const HELP_CLASS = "text-[11px] text-muted/70";
const BTN_BASE =
  "inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm transition disabled:cursor-not-allowed disabled:opacity-60";
const BTN_PRIMARY = `${BTN_BASE} border-white/15 bg-white/5 text-paper hover:border-brand/60 hover:bg-white/10`;
const BTN_DANGER = `${BTN_BASE} border-rose-500/30 bg-rose-500/10 text-rose-200 hover:border-rose-400/60 hover:bg-rose-500/20`;

/**
 * ImageUploader — เลือก/พรีวิว/อัปโหลดรูปโปรไฟล์ (avatar หรือ cover)
 * ---------------------------------------------------------------------------
 * - ตรวจขนาด/MIME/magic-byte ฝั่ง client ก่อน → ย่อเป็น WebP → อัปโหลดตรงไป Supabase Storage
 * - เมื่ออัปโหลดสำเร็จจะส่ง public URL กลับผ่าน onChange (ยังไม่บันทึกโปรไฟล์ — ผู้ใช้กด Save เอง)
 * - แสดงรูปด้วย CSS background-image (ไม่ใช้ next/image)
 */
export function ImageUploader({ kind, userId, value, onChange, disabled = false }: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  const hint = IMAGE_HINTS[kind];
  const maxBytes = getMaxBytes(kind);
  const isAvatar = kind === "avatar";
  const busy = status !== "idle";
  const previewUrl = value && isHttpUrl(value) ? value : null;

  function openPicker() {
    if (disabled || busy) return;
    inputRef.current?.click();
  }

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    setError(null);
    setStatus("preparing");

    const prepared = await prepareImage(file, kind);

    if (!prepared.ok) {
      setError(prepared.error);
      setStatus("idle");
      return;
    }

    setStatus("uploading");

    const uploaded = await uploadProfileImage(kind, userId, prepared.value.blob);

    if (!uploaded.ok) {
      setError(uploaded.error);
      setStatus("idle");
      return;
    }

    onChange(uploaded.url);
    setStatus("idle");
  }

  function handleRemove() {
    if (disabled || busy) return;
    setError(null);
    onChange("");
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <span className={LABEL_CLASS}>{hint.field}</span>
        {value ? (
          <button type="button" onClick={handleRemove} disabled={disabled || busy} className={BTN_DANGER}>
            <Trash2 className="size-4" aria-hidden />
            ลบรูป
          </button>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </p>
      ) : null}

      <input
        ref={inputRef}
        id={`upload-${kind}`}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFile}
        disabled={disabled || busy}
        className="sr-only"
      />

      {isAvatar ? (
        <div className="flex items-center gap-4">
          <span
            role="img"
            aria-label={previewUrl ? "ตัวอย่างรูปโปรไฟล์" : "ยังไม่มีรูปโปรไฟล์"}
            className="relative grid size-24 shrink-0 place-items-center overflow-hidden rounded-full border border-white/15 bg-gradient-to-br from-brand/40 via-accent/25 to-transparent text-2xl font-semibold text-paper"
          >
            {previewUrl ? (
              <span
                aria-hidden
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: toSafeBackgroundUrl(previewUrl) }}
              />
            ) : (
              <span aria-hidden>{hint.field.slice(0, 1)}</span>
            )}
            {busy ? (
              <span className="absolute inset-0 grid place-items-center bg-ink/60">
                <Loader2 className="size-5 animate-spin text-paper" aria-hidden />
              </span>
            ) : null}
          </span>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={openPicker}
              disabled={disabled || busy}
              className={BTN_PRIMARY}
            >
              {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <ImagePlus className="size-4" aria-hidden />}
              {busy ? (status === "preparing" ? "กำลังเตรียมภาพ…" : "กำลังอัปโหลด…") : previewUrl ? "เปลี่ยนรูปโปรไฟล์" : "เลือกไฟล์รูปโปรไฟล์"}
            </button>
            <span className={HELP_CLASS}>
              JPG/PNG/WEBP · สูงสุด {formatBytes(maxBytes)} · แนะนำ {hint.dimension}
            </span>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <div
            role="img"
            aria-label={previewUrl ? "ตัวอย่างภาพปก" : "ยังไม่มีภาพปก"}
            className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-brand/40 via-accent/20 to-ink-soft"
          >
            {previewUrl ? (
              <span
                aria-hidden
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: toSafeBackgroundUrl(previewUrl) }}
              />
            ) : (
              <span className="absolute inset-0 grid place-items-center text-xs uppercase tracking-[0.3em] text-muted">
                ยังไม่มีภาพปก
              </span>
            )}
            {busy ? (
              <span className="absolute inset-0 grid place-items-center bg-ink/60">
                <Loader2 className="size-6 animate-spin text-paper" aria-hidden />
              </span>
            ) : null}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={openPicker}
              disabled={disabled || busy}
              className={BTN_PRIMARY}
            >
              {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <UploadCloud className="size-4" aria-hidden />}
              {busy ? (status === "preparing" ? "กำลังเตรียมภาพ…" : "กำลังอัปโหลด…") : previewUrl ? "เปลี่ยนภาพปก" : "เลือกไฟล์ภาพปก"}
            </button>

            <span className={HELP_CLASS}>
              JPG/PNG/WEBP · สูงสุด {formatBytes(maxBytes)} · แนะนำ {hint.dimension}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
