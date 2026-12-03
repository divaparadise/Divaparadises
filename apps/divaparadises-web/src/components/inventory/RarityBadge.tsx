import { cn } from "@/lib/utils";
import { getRarityMeta, type ItemRarity } from "@/types/inventory";

type RarityBadgeProps = {
  rarity: ItemRarity;
  className?: string;
};

/** ป้ายระดับ rarity — สีตาม token ที่มีอยู่ใน tailwind.css เท่านั้น */
export function RarityBadge({ rarity, className }: RarityBadgeProps) {
  const meta = getRarityMeta(rarity);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.15em]",
        meta.borderClassName,
        meta.bgClassName,
        meta.className,
        className,
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {meta.label}
    </span>
  );
}
