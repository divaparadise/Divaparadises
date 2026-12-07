import { ClientDate } from "@/components/ui/client-date";

type DashboardHeaderProps = {
  displayName: string;
  role: string;
  /** ระดับ role จาก DB (owner = 100, super_admin = 90) — ใช้แค่จัดสี ไม่ใช้ตัดสินสิทธิ์ */
  level?: number;
  /** staff flag จาก DB — ใช้แค่จัดสี */
  isStaff?: boolean;
};

/** Top header — Welcome back + Display Name + Role + Current Date */
export function DashboardHeader({
  displayName,
  role,
  level,
  isStaff = false,
}: DashboardHeaderProps) {
  // จัดสีป้ายตามระดับ (ไม่ใช่การบังคับสิทธิ์ — บังคับที่ DB/RPC เท่านั้น)
  const isOwner = typeof level === "number" && level >= 100;
  const badgeClass = isOwner
    ? "border-gold/60 bg-gold/10 text-gold"
    : isStaff
      ? "border-brand/40 bg-brand/10 text-brand-soft"
      : "border-white/15 bg-white/5 text-muted";

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="text-[10px] uppercase tracking-[0.4em] text-brand-soft">
          Welcome back
        </p>

        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <h1 className="truncate text-lg font-semibold tracking-tight text-paper sm:text-xl">
            {displayName}
          </h1>
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[10px] uppercase tracking-[0.25em] ${badgeClass}`}
          >
            {role}
          </span>
        </div>
      </div>

      <p className="shrink-0 text-[10px] uppercase tracking-[0.3em] text-muted">
        <ClientDate />
      </p>
    </div>
  );
}
