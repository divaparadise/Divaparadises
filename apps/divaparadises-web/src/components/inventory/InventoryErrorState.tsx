import { GiftIcon } from "@/components/ui/icons";

type InventoryErrorStateProps = {
  message: string;
};

/** Error state — แยกจากการ์ด empty เพื่อให้ผู้ใช้รู้ว่า "โหลดไม่สำเร็จ" ไม่ใช่ "ไม่มีของ" */
export function InventoryErrorState({ message }: InventoryErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-destructive/40 bg-destructive/10 px-6 py-14 text-center"
    >
      <span className="grid size-14 place-items-center rounded-2xl border border-destructive/40 bg-destructive/15 text-destructive">
        <GiftIcon className="size-7" />
      </span>

      <div className="space-y-1.5">
        <p className="text-base font-semibold text-paper">โหลดคลังไอเทมไม่สำเร็จ</p>
        <p className="mx-auto max-w-md text-sm leading-relaxed text-muted">
          เกิดข้อผิดพลาดระหว่างอ่านข้อมูลจากเซิร์ฟเวอร์ กรุณาลองใหม่อีกครั้ง
        </p>
        <p className="mx-auto max-w-md font-mono text-[11px] break-words text-muted/70">
          {message}
        </p>
      </div>

      <a
        href="/dashboard/inventory"
        className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm text-paper transition hover:border-brand/50 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-gold/60 focus-visible:outline-none"
      >
        ลองอีกครั้ง
      </a>
    </div>
  );
}
