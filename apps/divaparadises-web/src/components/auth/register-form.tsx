"use client";

import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { AvatarPreview, getAvatarInitials } from "@/components/auth/avatar-preview";
import { CountrySelect, getCountryLabel } from "@/components/auth/country-select";
import { OAuthButtons } from "@/components/auth/oauth-buttons";
import { useUsernameCheck } from "@/hooks/useUsernameCheck";
import { getSupabase } from "@/lib/supabase/client";

type FormValues = {
  accountName: string;
  username: string;
  email: string;
  phone: string;
  gender: string;
  country: string;
  password: string;
  confirmPassword: string;
};

type FormErrors = Partial<Record<keyof FormValues | "terms", string>>;

const USERNAME_PATTERN = /^[a-zA-Z0-9._]+$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+?[0-9][0-9\s\-().]{5,19}$/;
const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

const GENDER_OPTIONS = [
  { value: "UNDISCLOSED", label: "Prefer not to say" },
  { value: "FEMALE", label: "Female" },
  { value: "MALE", label: "Male" },
  { value: "OTHER", label: "Other" },
] as const;

// รายการประเทศพร้อมธง ย้ายไปอยู่ใน `@/components/auth/country-select`

const EMPTY_VALUES: FormValues = {
  accountName: "",
  username: "",
  email: "",
  phone: "",
  gender: "UNDISCLOSED",
  country: "TH",
  password: "",
  confirmPassword: "",
};

/** validation เดียวกับที่ระบุใน spec */
function validate(values: FormValues, terms: boolean, privacy: boolean): FormErrors {
  const errors: FormErrors = {};

  const accountName = values.accountName.trim();
  const username = values.username.trim();
  const email = values.email.trim();
  const phone = values.phone.trim();

  if (!accountName) errors.accountName = "Account name is required.";
  else if (accountName.length < 3 || accountName.length > 100)
    errors.accountName = "Account name must be 3–100 characters.";

  if (!username) errors.username = "Username is required.";
  else if (username.length < 3 || username.length > 30)
    errors.username = "Username must be 3–30 characters.";
  else if (!USERNAME_PATTERN.test(username))
    errors.username = "Use a–z, A–Z, 0–9, dot (.) and underscore (_) only.";

  if (!email) errors.email = "Email is required.";
  else if (!EMAIL_PATTERN.test(email)) errors.email = "Enter a valid email address.";

  if (phone && !PHONE_PATTERN.test(phone))
    errors.phone = "Enter a valid phone number (e.g. +66 81 234 5678).";

  if (!values.password) errors.password = "Password is required.";
  else if (!PASSWORD_PATTERN.test(values.password))
    errors.password = "Use 8+ characters with uppercase, lowercase and a number.";

  if (!values.confirmPassword) errors.confirmPassword = "Confirm your password.";
  else if (values.confirmPassword !== values.password)
    errors.confirmPassword = "Passwords do not match.";

  if (!terms || !privacy) errors.terms = "You must accept the Terms and Privacy Policy.";

  return errors;
}

/** แปลง error จาก Supabase ให้เป็นข้อความที่อ่านเข้าใจง่าย */
function mapError(err: unknown): string {
  const message = err instanceof Error ? err.message : "";
  const lower = message.toLowerCase();

  if (lower.includes("already registered") || lower.includes("already been registered"))
    return "This email is already registered. Please sign in instead.";

  if (lower.includes("weak") || lower.includes("short") || lower.includes("characters"))
    return "Password is too weak. Use 8+ characters with uppercase, lowercase and a number.";

  if (lower.includes("database error"))
    return "สมัครไม่สำเร็จ — username หรืออีเมลนี้อาจถูกใช้ไปแล้ว กรุณาเปลี่ยนแล้วลองใหม่";

  if (lower.includes("rate limit") || lower.includes("too many"))
    return "พยายามบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่";

  if (lower.includes("network") || lower.includes("fetch"))
    return "Network error. Please check your connection and try again.";

  return message || "Something went wrong. Please try again.";
}

export function RegisterForm() {
  const router = useRouter();

  const [values, setValues] = useState<FormValues>(EMPTY_VALUES);
  const [terms, setTerms] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { status: usernameStatus, validationError: usernameValidationError } =
    useUsernameCheck(values.username);

  function update(field: keyof FormValues) {
    return (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const value = event.target.value;

      setValues((current) => ({ ...current, [field]: value }));
      setErrors((current) => ({ ...current, [field]: undefined }));
    };
  }

  function setCountry(code: string) {
    setValues((current) => ({ ...current, country: code }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError("");

    const nextErrors = validate(values, terms, privacy);

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    try {
      setLoading(true);

      const { data, error } = await getSupabase().auth.signUp({
        email: values.email.trim(),
        password: values.password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
          data: {
            // display_name / full_name → ให้ Supabase Studio (Authentication > Users) แสดงชื่อได้
            display_name: values.accountName.trim(),
            full_name: values.accountName.trim(),
            // account_name → คงไว้เพื่อความเข้ากันได้กับ trigger handle_new_user และโค้ดเดิม
            account_name: values.accountName.trim(),
            username: values.username.trim(),
            phone_number: values.phone.trim() || null,
            gender: values.gender,
            country: values.country,
            country_name: getCountryLabel(values.country),
            avatar_initials: getAvatarInitials(values.accountName),
          },
        },
      });

      if (error) throw error;

      // ถ้าโปรเจกต์เปิด "autoconfirm" (ไม่ต้องยืนยันอีเมล) Supabase จะคืน session มาทันที
      if (data.session) {
        router.push("/dashboard");
        router.refresh();
        return;
      }

      // ปกติ: ต้องยืนยันอีเมลก่อน → ไปหน้า success (path ใหม่)
      router.push(`/auth/register/success?email=${encodeURIComponent(values.email.trim())}`);
    } catch (err) {
      setServerError(mapError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-[600px] rounded-3xl border border-iri-line bg-iri-panel p-6 shadow-2xl sm:p-8">
      <div className="mb-8 flex flex-col gap-2 text-center">
        <h1 className="text-2xl font-bold text-white sm:text-3xl">Create your account</h1>
        <p className="text-sm text-iri-mist">
          Join Divaparadises — read, listen and create across the universe.
        </p>
      </div>

      <OAuthButtons />

      <div className="my-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-[#27272A]" />
        <span className="text-[10px] uppercase tracking-[0.3em] text-iri-mist">or</span>
        <span className="h-px flex-1 bg-[#27272A]" />
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        {serverError ? (
          <p
            role="alert"
            className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
          >
            {serverError}
          </p>
        ) : null}

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="reg-accountName" className="text-[10px] uppercase tracking-[0.3em] text-iri-mist">
              Account Name
            </label>
            <AvatarPreview name={values.accountName} className="size-9" />
          </div>
          <input
            id="reg-accountName"
            name="accountName"
            type="text"
            autoComplete="nickname"
            placeholder="Your display name"
            required
            minLength={3}
            maxLength={100}
            value={values.accountName}
            onChange={update("accountName")}
            disabled={loading}
            aria-invalid={Boolean(errors.accountName)}
            aria-describedby={errors.accountName ? "err-accountName" : undefined}
            className="w-full rounded-xl border border-iri-line bg-iri-void/70 px-4 py-3 text-sm text-white placeholder:text-iri-mist/60 outline-none transition focus:border-iri-gold focus:ring-2 focus:ring-iri-gold/25 disabled:opacity-60"
          />
          {errors.accountName ? (
            <p id="err-accountName" className="text-[11px] text-red-300">
              {errors.accountName}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="reg-username" className="text-[10px] uppercase tracking-[0.3em] text-iri-mist">
            Username
          </label>
          <input
            id="reg-username"
            name="username"
            type="text"
            autoComplete="username"
            placeholder="diva_creator"
            required
            minLength={3}
            maxLength={30}
            value={values.username}
            onChange={update("username")}
            disabled={loading}
            aria-invalid={Boolean(errors.username)}
            aria-describedby={errors.username ? "err-username" : undefined}
            className="w-full rounded-xl border border-iri-line bg-iri-void/70 px-4 py-3 text-sm text-white placeholder:text-iri-mist/60 outline-none transition focus:border-iri-gold focus:ring-2 focus:ring-iri-gold/25 disabled:opacity-60"
          />
          {errors.username || usernameValidationError ? (
            <p id="err-username" className="text-[11px] text-red-300">
              {errors.username ?? usernameValidationError}
            </p>
          ) : usernameStatus === "checking" ? (
            <p className="text-[11px] text-iri-mist">Checking availability...</p>
          ) : usernameStatus === "available" ? (
            <p className="text-[11px] text-green-300">✅ Username available</p>
          ) : usernameStatus === "taken" ? (
            <p className="text-[11px] text-red-300">❌ Username already taken</p>
          ) : usernameStatus === "error" ? (
            <p className="text-[11px] text-amber-300">
              Could not check availability. Please try again.
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="reg-email" className="text-[10px] uppercase tracking-[0.3em] text-iri-mist">
            Email
          </label>
          <input
            id="reg-email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            required
            value={values.email}
            onChange={update("email")}
            disabled={loading}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "err-email" : undefined}
            className="w-full rounded-xl border border-iri-line bg-iri-void/70 px-4 py-3 text-sm text-white placeholder:text-iri-mist/60 outline-none transition focus:border-iri-gold focus:ring-2 focus:ring-iri-gold/25 disabled:opacity-60"
          />
          {errors.email ? (
            <p id="err-email" className="text-[11px] text-red-300">
              {errors.email}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="reg-phone" className="text-[10px] uppercase tracking-[0.3em] text-iri-mist">
            Phone Number{" "}
            <span className="normal-case tracking-normal text-iri-mist/70">(optional)</span>
          </label>
          <input
            id="reg-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            placeholder="+66 81 234 5678"
            value={values.phone}
            onChange={update("phone")}
            disabled={loading}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "err-phone" : undefined}
            className="w-full rounded-xl border border-iri-line bg-iri-void/70 px-4 py-3 text-sm text-white placeholder:text-iri-mist/60 outline-none transition focus:border-iri-gold focus:ring-2 focus:ring-iri-gold/25 disabled:opacity-60"
          />
          {errors.phone ? (
            <p id="err-phone" className="text-[11px] text-red-300">
              {errors.phone}
            </p>
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label htmlFor="reg-gender" className="text-[10px] uppercase tracking-[0.3em] text-iri-mist">
              Gender
            </label>
            <select
              id="reg-gender"
              name="gender"
              value={values.gender}
              onChange={update("gender")}
              disabled={loading}
              className="w-full appearance-none rounded-xl border border-iri-line bg-iri-void/70 px-4 py-3 pr-10 text-sm text-white outline-none transition focus:border-iri-gold focus:ring-2 focus:ring-iri-gold/25 disabled:opacity-60"
              style={{
                backgroundImage:
                  "url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23A1A1AA' stroke-width='1.7'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
                backgroundRepeat: "no-repeat",
                backgroundPosition: "right 0.9rem center",
                backgroundSize: "16px",
              }}
            >
              {GENDER_OPTIONS.map((option) => (
                <option key={option.value} value={option.value} className="bg-iri-panel text-white">
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="reg-country" className="text-[10px] uppercase tracking-[0.3em] text-iri-mist">
              Country
            </label>
            <CountrySelect
              id="reg-country"
              value={values.country}
              onChange={setCountry}
              disabled={loading}
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="reg-password" className="text-[10px] uppercase tracking-[0.3em] text-iri-mist">
            Password
          </label>
          <div className="relative">
            <input
              id="reg-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="••••••••"
              required
              minLength={8}
              value={values.password}
              onChange={update("password")}
              disabled={loading}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "err-password" : undefined}
              className="w-full rounded-xl border border-iri-line bg-iri-void/70 px-4 py-3 pr-12 text-sm text-white placeholder:text-iri-mist/60 outline-none transition focus:border-iri-gold focus:ring-2 focus:ring-iri-gold/25 disabled:opacity-60"
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-iri-mist transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iri-gold/60"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {errors.password ? (
            <p id="err-password" className="text-[11px] text-red-300">
              {errors.password}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="reg-confirmPassword" className="text-[10px] uppercase tracking-[0.3em] text-iri-mist">
            Confirm Password
          </label>
          <div className="relative">
            <input
              id="reg-confirmPassword"
              name="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="••••••••"
              required
              minLength={8}
              value={values.confirmPassword}
              onChange={update("confirmPassword")}
              disabled={loading}
              aria-invalid={Boolean(errors.confirmPassword)}
              aria-describedby={errors.confirmPassword ? "err-confirmPassword" : undefined}
              className="w-full rounded-xl border border-iri-line bg-iri-void/70 px-4 py-3 pr-12 text-sm text-white placeholder:text-iri-mist/60 outline-none transition focus:border-iri-gold focus:ring-2 focus:ring-iri-gold/25 disabled:opacity-60"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((value) => !value)}
              aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-iri-mist transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iri-gold/60"
            >
              {showConfirmPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {errors.confirmPassword ? (
            <p id="err-confirmPassword" className="text-[11px] text-red-300">
              {errors.confirmPassword}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-2.5">
          <label className="flex items-start gap-3 text-sm text-iri-mist">
            <input
              type="checkbox"
              checked={terms}
              onChange={(event) => {
                setTerms(event.target.checked);
                setErrors((current) => ({ ...current, terms: undefined }));
              }}
              disabled={loading}
              className="mt-0.5 size-4 shrink-0 rounded border-iri-line bg-iri-void/70 text-[#7C3AED] focus:ring-iri-gold/40"
            />
            <span>
              I agree to the{" "}
              <Link
                href="/terms"
                className="text-iri-blush underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iri-gold/60"
              >
                Terms of Service
              </Link>
            </span>
          </label>

          <label className="flex items-start gap-3 text-sm text-iri-mist">
            <input
              type="checkbox"
              checked={privacy}
              onChange={(event) => {
                setPrivacy(event.target.checked);
                setErrors((current) => ({ ...current, terms: undefined }));
              }}
              disabled={loading}
              className="mt-0.5 size-4 shrink-0 rounded border-iri-line bg-iri-void/70 text-[#7C3AED] focus:ring-iri-gold/40"
            />
            <span>
              I agree to the{" "}
              <Link
                href="/privacy"
                className="text-iri-blush underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iri-gold/60"
              >
                Privacy Policy
              </Link>
            </span>
          </label>

          {errors.terms ? <p className="text-[11px] text-red-300">{errors.terms}</p> : null}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-1 inline-flex w-full items-center justify-center rounded-xl bg-iri-violet px-6 py-3 text-sm font-semibold text-white transition hover:bg-iri-orchid focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iri-gold-light/60 focus-visible:ring-offset-2 focus-visible:ring-offset-iri-panel disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Creating account..." : "Create Account"}
        </button>

        <p className="text-center text-[11px] leading-relaxed text-iri-mist/70">
          By creating an account you agree to the Terms of Service and Privacy Policy.
        </p>

        <p className="text-center text-[11px] text-iri-mist/70">
          Already have an account?{" "}
          <Link
            href="/auth/login"
            className="text-iri-blush underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iri-gold/60"
          >
            Sign In
          </Link>
        </p>
      </form>
    </div>
  );
}