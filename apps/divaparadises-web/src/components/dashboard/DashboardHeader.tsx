import { ClientDate } from "@/components/ui/client-date";

type DashboardHeaderProps = {
  displayName: string;
  role: string;
};

/** Top header — Welcome back + Display Name + Role + Current Date */
export function DashboardHeader({ displayName, role }: DashboardHeaderProps) {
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
          <span className="rounded-full border border-brand/40 bg-brand/10 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.25em] text-brand-soft">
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
