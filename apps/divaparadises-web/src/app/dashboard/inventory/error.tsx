"use client";

import { useEffect } from "react";

type InventoryRouteErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

/** Route error boundary — แสดงผลเมื่อ render/load หน้า Inventory ล้มเหลว */
export default function InventoryRouteError({ error, reset }: InventoryRouteErrorProps) {
  useEffect(() => {
    console.error("[inventory] route error:", error.message);
  }, [error]);

  return (
    <main className="flex flex-1 items-center justify-center px-5 py-16">
      <div
        role="alert"
        className="w-full max-w-md rounded-3xl border border-destructive/40 bg-destructive/10 p-6 text-center"
      >
        <p className="text-base font-semibold text-paper">เกิดข้อผิดพลาดในหน้าคลังไอเทม</p>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          กรุณาลองใหม่อีกครั้ง หากยังพบปัญหาโปรดติดต่อทีมสนับสนุน
        </p>
        <p className="mt-2 font-mono text-[11px] break-words text-muted/70">
          {error.digest ?? error.message}
        </p>

        <button
          type="button"
          onClick={reset}
          className="mt-5 inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm text-paper transition hover:border-brand/50 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-gold/60 focus-visible:outline-none"
        >
          ลองอีกครั้ง
        </button>
      </div>
    </main>
  );
}
