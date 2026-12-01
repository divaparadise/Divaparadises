export type ActivityItem = {
  id: string;
  type: "DEPOSIT" | "WITHDRAW" | "TRANSFER";
  amount: number;
  description: string | null;
  createdAt: string;
};

type RecentActivityProps = {
  transactions: ActivityItem[];
};

const TYPE_STYLE: Record<ActivityItem["type"], string> = {
  DEPOSIT: "border-emerald-400/40 bg-emerald-400/10 text-emerald-200",
  WITHDRAW: "border-rose-400/40 bg-rose-400/10 text-rose-200",
  TRANSFER: "border-sky-400/40 bg-sky-400/10 text-sky-200",
};

/** Recent activity — 10 รายการล่าสุด (ใหม่ → เก่า) */
export function RecentActivity({ transactions }: RecentActivityProps) {
  return (
    <section
      aria-labelledby="activity-heading"
      className="rounded-3xl border border-white/10 bg-surface/40 p-6 backdrop-blur"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id="activity-heading" className="text-sm font-semibold text-paper">
          Recent activity
        </h2>
        <span className="text-[10px] uppercase tracking-[0.3em] text-muted">
          Latest {transactions.length}
        </span>
      </div>

      {transactions.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-white/10 px-4 py-10 text-center">
          <p className="text-sm text-muted">No activity found</p>
        </div>
      ) : (
        <ul className="mt-5 divide-y divide-white/5">
          {transactions.map((item) => (
            <li key={item.id} className="flex items-center gap-3 py-3.5">
              <span
                className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[9px] uppercase tracking-[0.2em] ${TYPE_STYLE[item.type]}`}
              >
                {item.type}
              </span>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-paper">
                  {item.description ?? "—"}
                </p>
                <p className="mt-0.5 text-[11px] text-muted">{item.createdAt}</p>
              </div>

              <span className="shrink-0 font-mono text-sm text-paper">
                {item.amount.toFixed(2)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
