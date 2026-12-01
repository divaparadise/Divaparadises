"use client";

import Link from "next/link";
import { useState, type ChangeEvent, type FormEvent } from "react";

import {
  AUTH_PRIMARY_BUTTON_CLASS,
  AuthField,
  AuthInput,
  AuthSelect,
} from "@/components/auth/auth-field";

type RegisterResponse = {
  success: boolean;
  error?: string;
  message?: string;
  code?: string;
  verificationUrl?: string;
};

type FormValues = {
  displayName: string;
  username: string;
  email: string;
  phoneNumber: string;
  gender: string;
  country: string;
  password: string;
  confirmPassword: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_PATTERN = /^[a-z0-9_]{3,20}$/;
const PHONE_PATTERN = /^\+?[0-9][0-9\s-]{5,18}$/;

const GENDER_OPTIONS = [
  { value: "UNDISCLOSED", label: "ไม่ระบุ" },
  { value: "FEMALE", label: "หญิง" },
  { value: "MALE", label: "ชาย" },
  { value: "OTHER", label: "อื่น ๆ" },
] as const;

const COUNTRY_OPTIONS = [
  { value: "TH", label: "ไทย (Thailand)" },
  { value: "SG", label: "สิงคโปร์ (Singapore)" },
  { value: "JP", label: "ญี่ปุ่น (Japan)" },
  { value: "KR", label: "เกาหลี (South Korea)" },
  { value: "CN", label: "จีน (China)" },
  { value: "TW", label: "ไต้หวัน (Taiwan)" },
  { value: "VN", label: "เวียดนาม (Vietnam)" },
  { value: "ID", label: "อินโดนีเซีย (Indonesia)" },
  { value: "MY", label: "มาเลเซีย (Malaysia)" },
  { value: "PH", label: "ฟิลิปปินส์ (Philippines)" },
  { value: "IN", label: "อินเดีย (India)" },
  { value: "AU", label: "ออสเตรเลีย (Australia)" },
  { value: "GB", label: "สหราชอาณาจักร (UK)" },
  { value: "US", label: "สหรัฐอเมริกา (USA)" },
  { value: "OTHER", label: "อื่น ๆ (Other)" },
] as const;

/** validation ฝั่ง client (เงื่อนไขเดียวกับ API) */
function validate(values: FormValues): string | null {
  const displayName = values.displayName.trim();
  const username = values.username.trim().toLowerCase();
  const email = values.email.trim();

  if (
    !displayName ||
    !username ||
    !email ||
    !values.password ||
    !values.confirmPassword
  ) {
    return "กรุณากรอกข้อมูลที่จำเป็นให้ครบ";
  }

  if (displayName.length < 3 || displayName.length > 50) {
    return "ชื่อที่แสดงต้องยาว 3–50 ตัวอักษร";
  }

  if (!USERNAME_PATTERN.test(username)) {
    return "Username ใช้ a-z, 0-9, _ ยาว 3–20 ตัวอักษร";
  }

  if (!EMAIL_PATTERN.test(email)) {
    return "กรุณากรอกอีเมลให้ถูกต้อง";
  }

  if (values.phoneNumber.trim() && !PHONE_PATTERN.test(values.phoneNumber.trim())) {
    return "กรุณากรอกเบอร์โทรให้ถูกต้อง (เช่น +66812345678)";
  }

  if (values.password.length < 8) {
    return "รหัสผ่านต้องยาวอย่างน้อย 8 ตัวอักษร";
  }

  if (values.password.length > 100) {
    return "รหัสผ่านต้องไม่เกิน 100 ตัวอักษร";
  }

  if (values.password !== values.confirmPassword) {
    return "รหัสผ่านยืนยันไม่ตรงกัน";
  }

  return null;
}

type RegisterFormProps = {
  onRegistered?: () => void;
};

export function RegisterForm({ onRegistered }: RegisterFormProps) {
  const [values, setValues] = useState<FormValues>({
    displayName: "",
    username: "",
    email: "",
    phoneNumber: "",
    gender: "UNDISCLOSED",
    country: "TH",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [isRateLimited, setIsRateLimited] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [verificationUrl, setVerificationUrl] = useState<string | null>(null);

  function update(field: keyof FormValues) {
    return (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const value =
        field === "username" ? event.target.value.toLowerCase() : event.target.value;

      setValues((current) => ({ ...current, [field]: value }));
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsRateLimited(false);

    const localError = validate(values);

    if (localError) {
      setError(localError);
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: values.displayName.trim(),
          username: values.username.trim().toLowerCase(),
          email: values.email.trim().toLowerCase(),
          phoneNumber: values.phoneNumber.trim() || undefined,
          gender: values.gender,
          country: values.country,
          password: values.password,
          confirmPassword: values.confirmPassword,
        }),
      });

      const data = (await response.json()) as RegisterResponse;

      if (!response.ok || !data.success) {
        setError(data.message ?? data.error ?? "สมัครสมาชิกไม่สำเร็จ");
        setIsRateLimited(data.code === "RATE_LIMITED" || response.status === 429);
        return;
      }

      setVerificationUrl(data.verificationUrl ?? null);
      setRegistered(true);
      onRegistered?.();
    } catch {
      setError("เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาลองใหม่อีกครั้ง");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (registered) {
    return (
      <div className="flex flex-col gap-4">
        <p
          role="status"
          className="rounded-xl border border-emerald-400/40 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200"
        >
          Account created successfully. Please verify your email before signing in.
        </p>

        <p className="text-[12px] leading-relaxed text-muted">
          สมัครด้วยอีเมล <span className="text-paper">{values.email.trim().toLowerCase()}</span> —
          ต้องยืนยันอีเมลก่อนจึงจะเข้าสู่ระบบได้
        </p>

        {verificationUrl ? (
          <div className="rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-[12px] leading-relaxed text-amber-100">
            <p className="font-medium">Local only — verification link (ยังไม่ต่อ email provider)</p>
            <Link
              href={verificationUrl}
              className="mt-1 block break-all text-brand-soft underline underline-offset-4"
            >
              {verificationUrl}
            </Link>
            <Link href={verificationUrl} className={`${AUTH_PRIMARY_BUTTON_CLASS} mt-3`}>
              เปิดลิงก์ยืนยันอีเมล
            </Link>
          </div>
        ) : (
          <p className="text-sm leading-relaxed text-muted">
            เราไม่ได้ส่งอีเมลจริงในเวอร์ชันนี้ — ดูลิงก์ยืนยันได้จาก log ของเซิร์ฟเวอร์
            (`[auth] verification link for …`) หรือขอลิงก์ใหม่ที่หน้า{" "}
            <Link
              href={`/verify-email?email=${encodeURIComponent(values.email.trim().toLowerCase())}`}
              className="text-brand-soft underline underline-offset-4"
            >
              ยืนยันอีเมล
            </Link>
          </p>
        )}

        <Link
          href={`/login?registered=1&email=${encodeURIComponent(values.email.trim().toLowerCase())}`}
          className="inline-flex w-full items-center justify-center rounded-xl border border-line bg-surface/60 px-6 py-3 text-sm text-paper transition hover:border-brand/50 hover:bg-surface"
        >
          ไปหน้า login
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full flex-col gap-4" noValidate>
      {error ? (
        <p
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
        >
          {error}
        </p>
      ) : null}

      {isRateLimited ? (
        <p className="rounded-xl border border-line bg-surface/60 px-4 py-3 text-[12px] leading-relaxed text-muted">
          ถูกจำกัดจำนวนครั้งชั่วคราว (นับเฉพาะการสมัครที่สำเร็จ 3 บัญชี / 15 นาที) — รอตามเวลาที่ระบุ
          หรือรีเซ็ตระหว่างพัฒนาด้วย{" "}
          <code className="rounded bg-white/10 px-1.5 py-0.5 text-[11px] text-paper">
            npm run db:reset-rate-limits
          </code>
        </p>
      ) : null}

      <AuthField id="displayName" label="Account Name" hint="ชื่อที่แสดงบนโปรไฟล์ · 3–50 ตัวอักษร">
        <AuthInput
          id="displayName"
          value={values.displayName}
          onChange={update("displayName")}
          autoComplete="nickname"
          placeholder="Your display name"
          required
          minLength={3}
          maxLength={50}
          disabled={isSubmitting}
        />
      </AuthField>

      <AuthField id="username" label="Username" hint="a-z, 0-9, _ · 3–20 ตัวอักษร (ใช้เป็น handle)">
        <AuthInput
          id="username"
          value={values.username}
          onChange={update("username")}
          autoComplete="username"
          placeholder="diva_creator"
          required
          minLength={3}
          maxLength={20}
          pattern="[a-z0-9_]{3,20}"
          disabled={isSubmitting}
        />
      </AuthField>

      <AuthField id="email" label="Email">
        <AuthInput
          id="email"
          type="email"
          value={values.email}
          onChange={update("email")}
          autoComplete="email"
          placeholder="you@example.com"
          required
          disabled={isSubmitting}
          inputMode="email"
        />
      </AuthField>

      <AuthField id="phoneNumber" label="Phone Number" hint="ไม่บังคับ · เช่น +66812345678">
        <AuthInput
          id="phoneNumber"
          type="tel"
          value={values.phoneNumber}
          onChange={update("phoneNumber")}
          autoComplete="tel"
          placeholder="+66 81 234 5678"
          disabled={isSubmitting}
          inputMode="tel"
        />
      </AuthField>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <AuthField id="gender" label="Gender">
          <AuthSelect
            id="gender"
            value={values.gender}
            onChange={update("gender")}
            options={GENDER_OPTIONS}
            disabled={isSubmitting}
          />
        </AuthField>

        <AuthField id="country" label="Country">
          <AuthSelect
            id="country"
            value={values.country}
            onChange={update("country")}
            options={COUNTRY_OPTIONS}
            disabled={isSubmitting}
          />
        </AuthField>
      </div>

      <AuthField id="password" label="Password" hint="8–100 ตัวอักษร">
        <AuthInput
          id="password"
          type="password"
          value={values.password}
          onChange={update("password")}
          autoComplete="new-password"
          placeholder="••••••••"
          required
          minLength={8}
          maxLength={100}
          disabled={isSubmitting}
        />
      </AuthField>

      <AuthField id="confirmPassword" label="Confirm Password">
        <AuthInput
          id="confirmPassword"
          type="password"
          value={values.confirmPassword}
          onChange={update("confirmPassword")}
          autoComplete="new-password"
          placeholder="••••••••"
          required
          minLength={8}
          maxLength={100}
          disabled={isSubmitting}
        />
      </AuthField>

      <button type="submit" disabled={isSubmitting} className={`${AUTH_PRIMARY_BUTTON_CLASS} mt-1`}>
        {isSubmitting ? "กำลังสร้างบัญชี…" : "Create Account"}
      </button>

      <p className="text-center text-[11px] text-muted/70">
        มีบัญชีแล้ว?{" "}
        <Link href="/login" className="text-brand-soft underline-offset-4 hover:underline">
          เข้าสู่ระบบ
        </Link>
      </p>
    </form>
  );
}
