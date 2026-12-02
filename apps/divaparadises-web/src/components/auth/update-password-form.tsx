"use client";

import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { getSupabase } from "@/lib/supabase/client";

const INPUT =
  "w-full rounded-xl border border-iri-line bg-iri-void/70 px-4 py-3 pr-12 text-sm text-iri-ivory placeholder:text-iri-mist/50 outline-none transition focus:border-iri-gold/60 focus:ring-2 focus:ring-iri-gold/25 disabled:opacity-60";
const LABEL = "text-[10px] uppercase tracking-[0.3em] text-iri-mist";
const PRIMARY =
  "inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-iri-violet via-iri-orchid to-iri-rose px-6 py-3 text-sm font-semibold text-white shadow-[0_16px_40px_-18px_rgba(192,38,211,0.9)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iri-gold-light/70 disabled:cursor-not-allowed disabled:opacity-60";

const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

/** ตั้งรหัสผ่านใหม่ — ต้องมี session จากลิงก์ recovery ก่อน */
export function UpdatePasswordForm() {
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!PASSWORD_PATTERN.test(password)) {
      setError("รหัสผ่านต้องยาว 8 ตัวอักษรขึ้นไป มีตัวพิมพ์ใหญ่ ตัวพิมพ์เล็ก และตัวเลข");
      return;
    }

    if (password !== repeat) {
      setError("รหัสผ่านยืนยันไม่ตรงกัน");
      return;
    }

    try {
      setLoading(true);

      const { error: updateError } = await getSupabase().auth.updateUser({ password });

      if (updateError) throw updateError;

      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "อัปเดตรหัสผ่านไม่สำเร็จ");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      {error ? (
        <p
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
        >
          {error}
        </p>
      ) : null}

      <div className="flex flex-col gap-2">
        <label htmlFor="new-password" className={LABEL}>
          รหัสผ่านใหม่
        </label>
        <div className="relative">
          <input
            id="new-password"
            name="password"
            type={show ? "text" : "password"}
            autoComplete="new-password"
            placeholder="••••••••"
            required
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={loading}
            className={INPUT}
          />
          <button
            type="button"
            onClick={() => setShow((value) => !value)}
            aria-label={show ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-iri-mist transition hover:text-iri-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iri-gold-light/70"
          >
            {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="confirm-new-password" className={LABEL}>
          ยืนยันรหัสผ่าน
        </label>
        <input
          id="confirm-new-password"
          name="confirmPassword"
          type={show ? "text" : "password"}
          autoComplete="new-password"
          placeholder="••••••••"
          required
          minLength={8}
          value={repeat}
          onChange={(event) => setRepeat(event.target.value)}
          disabled={loading}
          className={INPUT}
        />
      </div>

      <button type="submit" disabled={loading} className={PRIMARY}>
        {loading ? <Loader2 className="size-4 animate-spin" /> : null}
        {loading ? "กำลังบันทึก…" : "บันทึกรหัสผ่านใหม่"}
      </button>
    </form>
  );
}