import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function GoogleIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden focusable="false" {...props}>
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.24 1.4-1.7 4.1-5.5 4.1A6.2 6.2 0 0 1 12 5.8c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.2 14.6 2.2 12 2.2a9.8 9.8 0 1 0 0 19.6c5.7 0 9.4-4 9.4-9.6 0-.6-.06-1.1-.15-1.6H12Z"
      />
    </svg>
  );
}

function FacebookIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden focusable="false" {...props}>
      <path
        fill="#1877F2"
        d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.5-3.89 3.77-3.89 1.1 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.45 2.89h-2.33v6.99A10 10 0 0 0 22 12Z"
      />
    </svg>
  );
}

function XIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden focusable="false" {...props}>
      <path
        fill="currentColor"
        d="M17.53 3H20l-5.4 6.17L21 21h-4.9l-3.84-5.02L7.86 21H5.4l5.78-6.6L3 3h4.99l3.47 4.59L17.53 3Zm-.86 16.2h1.37L7.4 4.7H5.93l10.74 14.5Z"
      />
    </svg>
  );
}

const PROVIDERS = [
  { id: "google", label: "Continue with Google", Icon: GoogleIcon },
  { id: "facebook", label: "Continue with Facebook", Icon: FacebookIcon },
  { id: "x", label: "Continue with X", Icon: XIcon },
] as const;

/**
 * ปุ่ม OAuth สไตล์ Leonardo — **ยังไม่เปิดใช้งานจริง**
 * (โปรเจกต์ยังไม่ได้ตั้งค่า client id/secret ของ Google/Facebook/X)
 * จึงแสดงเป็น disabled + ป้าย "เร็ว ๆ นี้" เพื่อไม่หลอกผู้ใช้
 */
export function OAuthButtons() {
  return (
    <div className="flex flex-col gap-2.5">
      {PROVIDERS.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          disabled
          aria-disabled="true"
          title="OAuth ยังไม่เปิดใช้งาน — ระหว่างนี้ใช้ Continue with Email"
          className="flex w-full cursor-not-allowed items-center gap-3 rounded-xl border border-line bg-surface/70 px-4 py-3 text-sm text-paper/60 transition"
        >
          <Icon className="size-4 shrink-0 opacity-70" />
          <span className="truncate">{label}</span>
          <span className="ml-auto shrink-0 rounded-full border border-white/10 px-2 py-0.5 text-[9px] uppercase tracking-[0.2em] text-muted/70">
            เร็ว ๆ นี้
          </span>
        </button>
      ))}

      <p className="mt-1 text-[11px] leading-relaxed text-muted/60">
        Google · Facebook · X กำลังจะเปิดให้ใช้ — ระหว่างนี้สมัคร/เข้าสู่ระบบด้วยอีเมลได้เลย
      </p>
    </div>
  );
}
