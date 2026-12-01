/**
 * รับเฉพาะ path ภายในเว็บ (`/xxx`) — กัน open redirect
 * ค่าที่ไม่ปลอดภัย (`//evil.com`, `http://…`, ค่าว่าง) จะถูกแทนด้วย /dashboard
 */
export const DEFAULT_REDIRECT = "/dashboard";

export function safeRedirectTarget(value: string | undefined | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return DEFAULT_REDIRECT;
  }

  return value;
}
