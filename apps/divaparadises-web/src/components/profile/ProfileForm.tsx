"use client";

import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type FormEvent } from "react";

import { ImageUploader } from "@/components/profile/ImageUploader";
import { PROFILE_LIMITS, validateProfileInput } from "@/lib/profile/validation";
import { deleteProfileImage } from "@/lib/storage/uploads";

type ProfileFormProps = {
  userId: string;
  initial: {
    displayName: string;
    avatarUrl: string;
    coverUrl: string;
    bio: string;
    country: string;
  };
};

type ProfileResponse = {
  success: boolean;
  error?: string;
};

const INPUT_CLASS =
  "w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-paper placeholder:text-muted/60 outline-none transition focus:border-brand/60 focus:bg-white/[0.07] focus:ring-2 focus:ring-brand/30 disabled:opacity-60";

const LABEL_CLASS = "text-[11px] uppercase tracking-[0.3em] text-muted";

export function ProfileForm({ userId, initial }: ProfileFormProps) {
  const router = useRouter();
  const [values, setValues] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  function update(field: keyof typeof values) {
    return (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setValues((current) => ({ ...current, [field]: event.target.value }));
      setSaved(false);
    };
  }

  function setImage(field: "avatarUrl" | "coverUrl") {
    return (nextUrl: string) => {
      setValues((current) => ({ ...current, [field]: nextUrl }));
      setSaved(false);
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaved(false);

    const check = validateProfileInput(values, { userId });

    if (!check.ok) {
      setError(check.error);
      return;
    }

    setIsSaving(true);

    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(check.value),
      });

      const data = (await response.json()) as ProfileResponse;

      if (!response.ok || !data.success) {
        setError(data.error ?? "บันทึกโปรไฟล์ไม่สำเร็จ");
        return;
      }

      // ลบไฟล์เดิมแบบ best-effort (หลังบันทึกสำเร็จเท่านั้น — กันกรณีผู้ใช้กดยกเลิก)
      const removed: string[] = [];

      if (initial.avatarUrl && initial.avatarUrl !== check.value.avatarUrl) {
        if (await deleteProfileImage(initial.avatarUrl)) removed.push("avatar");
      }

      if (initial.coverUrl && initial.coverUrl !== check.value.coverUrl) {
        if (await deleteProfileImage(initial.coverUrl)) removed.push("cover");
      }

      setSaved(true);
      setValues((current) => ({ ...current, avatarUrl: check.value.avatarUrl ?? "", coverUrl: check.value.coverUrl ?? "" }));
      router.refresh();
    } catch {
      setError("เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาลองใหม่อีกครั้ง");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-5 rounded-3xl border border-white/10 bg-surface/40 p-6 backdrop-blur"
      noValidate
    >
      {saved ? (
        <p
          role="status"
          className="rounded-xl border border-emerald-400/40 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200"
        >
          บันทึกโปรไฟล์เรียบร้อยแล้ว
        </p>
      ) : null}

      {error ? (
        <p
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
        >
          {error}
        </p>
      ) : null}

      <div className="flex flex-col gap-2">
        <label htmlFor="displayName" className={LABEL_CLASS}>
          Display Name
        </label>
        <input
          id="displayName"
          name="displayName"
          type="text"
          required
          minLength={PROFILE_LIMITS.displayNameMin}
          maxLength={PROFILE_LIMITS.displayNameMax}
          value={values.displayName}
          onChange={update("displayName")}
          disabled={isSaving}
          aria-describedby="displayName-hint"
          className={INPUT_CLASS}
        />
        <span id="displayName-hint" className="text-[11px] text-muted/70">
          {PROFILE_LIMITS.displayNameMin}–{PROFILE_LIMITS.displayNameMax} ตัวอักษร (จำเป็น)
        </span>
      </div>

      <div className="flex flex-col gap-2">
        <ImageUploader
          kind="avatar"
          userId={userId}
          value={values.avatarUrl}
          onChange={setImage("avatarUrl")}
          disabled={isSaving}
        />
      </div>

      <div className="flex flex-col gap-2 border-t border-white/5 pt-5">
        <ImageUploader
          kind="cover"
          userId={userId}
          value={values.coverUrl}
          onChange={setImage("coverUrl")}
          disabled={isSaving}
        />
        <span className="text-[11px] text-muted/70">
          ภาพปกจะแสดงบนหน้าโปรไฟล์ของคุณ (อัตราส่วน 16:9)
        </span>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="bio" className={LABEL_CLASS}>
          Bio
        </label>
        <textarea
          id="bio"
          name="bio"
          rows={4}
          maxLength={PROFILE_LIMITS.bioMax}
          value={values.bio}
          onChange={update("bio")}
          placeholder="แนะนำตัวสั้น ๆ"
          disabled={isSaving}
          aria-describedby="bio-hint"
          className={`${INPUT_CLASS} resize-y`}
        />
        <span id="bio-hint" className="text-[11px] text-muted/70">
          ไม่บังคับ · ไม่เกิน {PROFILE_LIMITS.bioMax} ตัวอักษร
        </span>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="country" className={LABEL_CLASS}>
          Country
        </label>
        <input
          id="country"
          name="country"
          type="text"
          maxLength={PROFILE_LIMITS.countryMax}
          value={values.country}
          onChange={update("country")}
          placeholder="TH / US / JP หรือชื่อประเทศ"
          disabled={isSaving}
          aria-describedby="country-hint"
          className={INPUT_CLASS}
        />
        <span id="country-hint" className="text-[11px] text-muted/70">
          ไม่บังคับ · ISO code หรือชื่อประเทศ ไม่เกิน {PROFILE_LIMITS.countryMax} ตัวอักษร
        </span>
      </div>

      <div className="mt-2 flex flex-col gap-3 sm:flex-row">
        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex w-full items-center justify-center rounded-full bg-gradient-to-r from-gold via-amber-200 to-gold px-6 py-3 text-sm font-medium text-ink shadow-[0_18px_45px_-18px_rgba(245,201,122,0.85)] transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/70 focus-visible:ring-offset-2 focus-visible:ring-offset-ink disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
        >
          {isSaving ? "Saving…" : "Save changes"}
        </button>

        <button
          type="button"
          onClick={() => router.push("/dashboard")}
          disabled={isSaving}
          className="inline-flex w-full items-center justify-center rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm text-paper transition hover:border-brand/60 hover:bg-white/10 disabled:opacity-70 sm:w-auto"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
