import { cn } from "@/lib/utils";

type AvatarPreviewProps = {
  /** Account Name ที่ผู้ใช้พิมพ์อยู่ */
  name: string;
  className?: string;
};

/**
 * ดึงอักษรย่อจาก Account Name
 * - ตัวแรกของคำแรก + ตัวแรกของคำที่สอง  → "Sonya Grace" = "SG"
 * - คำเดียว                              → "Sonya" = "S"
 * - ว่าง                                   → fallback "S"
 */
export function getAvatarInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) return "S";

  const first = parts[0]?.charAt(0) ?? "";

  if (parts.length === 1) return first.toUpperCase() || "S";

  const second = parts[1]?.charAt(0) ?? "";

  return (first + second).toUpperCase() || "S";
}

/**
 * Avatar preview — อัปเดตสดตามการพิมพ์ Account Name
 * (เป็น element ตกแต่ง จึง aria-hidden เพื่อไม่ให้ screen reader พูดซ้ำ)
 */
export function AvatarPreview({ name, className }: AvatarPreviewProps) {
  return (
    <div
      aria-hidden
      className={cn(
        "grid size-14 shrink-0 place-items-center rounded-full border border-[#7C3AED]/40 bg-gradient-to-br from-[#7C3AED]/40 via-[#8B5CF6]/25 to-transparent font-semibold text-white shadow-[0_10px_30px_-12px_rgba(124,58,237,0.8)]",
        className,
      )}
    >
      <span className="text-base tracking-wide">{getAvatarInitials(name)}</span>
    </div>
  );
}