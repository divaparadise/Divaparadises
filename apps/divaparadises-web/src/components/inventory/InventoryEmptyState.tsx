import { GiftIcon } from "@/components/ui/icons";

type InventoryEmptyStateProps = {
  /** true = มีตัวกรอง/คำค้นอยู่ (แสดงปุ่มล้างตัวกรอง) */
  hasFilters: boolean;
  onClearFilters: () => void;
  /** จำนวนไอเทมทั้งหมดที่ผู้ใช้มี (ก่อนกรอง) */
  totalItems: number;
};

/** สถานะว่าง — แยกข้อความระหว่าง "คลังว่างจริง" กับ "กรองแล้วไม่เจอ" */
export function InventoryEmptyState({
  hasFilters,
  onClearFilters,
  totalItems,
}: InventoryEmptyStateProps) {
  const isEmptyInventory = totalItems === 0;

  return (
    <div
      role="status"
      className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-white/12 bg-surface/25 px-6 py-14 text-center"
    >
      <span className="grid size-14 place-items-center rounded-2xl border border-white/10 bg-white/5 text-brand-soft">
        <GiftIcon className="size-7" />
      </span>

      <div className="space-y-1.5">
        <p className="text-base font-semibold text-paper">
          {isEmptyInventory ? "คลังของคุณยังว่าง" : "No items found."}
        </p>
        <p className="mx-auto max-w-md text-sm leading-relaxed text-muted">
          {isEmptyInventory
            ? "เมื่อคุณได้รับของขวัญ แบดจ์ หรือไอเทมจากกิจกรรม ไอเทมจะปรากฏที่นี่"
            : "ไม่พบไอเทมที่ตรงกับตัวกรองหรือคำค้นของคุณ ลองล้างตัวกรองแล้วค้นหาอีกครั้ง"}
        </p>
      </div>

      {hasFilters ? (
        <button
          type="button"
          onClick={onClearFilters}
          className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm text-paper transition hover:border-brand/50 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-gold/60 focus-visible:outline-none"
        >
          ล้างตัวกรองทั้งหมด
        </button>
      ) : null}
    </div>
  );
}
