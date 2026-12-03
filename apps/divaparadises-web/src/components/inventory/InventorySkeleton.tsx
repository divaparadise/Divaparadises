const SKELETON_KEYS = Array.from({ length: 12 }, (_, index) => `skeleton-${index}`);

/** Loading state — ใช้ทั้ง `<Suspense fallback>` และ `loading.tsx` */
export function InventorySkeleton() {
  return (
    <div className="animate-pulse" aria-busy="true" aria-live="polite">
      <span className="sr-only">กำลังโหลดคลังไอเทม…</span>

      {/* tabs */}
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 10 }, (_, index) => `tab-${index}`).map((key) => (
          <div
            key={key}
            className="h-9 w-24 rounded-full border border-white/10 bg-white/5"
          />
        ))}
      </div>

      {/* toolbar */}
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <div className="h-10 flex-1 rounded-xl border border-white/10 bg-white/5" />
        <div className="h-10 w-full rounded-xl border border-white/10 bg-white/5 sm:w-40" />
        <div className="h-10 w-full rounded-xl border border-white/10 bg-white/5 sm:w-48" />
      </div>

      {/* grid */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
        {SKELETON_KEYS.map((key) => (
          <div
            key={key}
            className="rounded-3xl border border-white/10 bg-surface/40 p-3"
          >
            <div className="aspect-square w-full rounded-2xl bg-white/5" />
            <div className="mt-3 h-3 w-3/4 rounded-full bg-white/10" />
            <div className="mt-2 h-3 w-1/2 rounded-full bg-white/5" />
          </div>
        ))}
      </div>
    </div>
  );
}
