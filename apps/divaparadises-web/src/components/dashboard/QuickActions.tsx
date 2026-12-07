import Link from "next/link";
import type { ComponentType, SVGProps } from "react";

import {
  BookIcon,
  GiftIcon,
  MusicIcon,
  PencilIcon,
  SettingsIcon,
  WalletIcon,
} from "@/components/ui/icons";

type QuickAction = {
  label: string;
  description: string;
  href: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  /** ยังไม่ implement — แสดงป้าย "Soon" */
  soon?: boolean;
};

/** Quick actions — `soon: true` = หน้ายังเป็น placeholder, ไม่ระบุ/`false` = ใช้งานได้แล้ว */
const QUICK_ACTIONS: QuickAction[] = [
  {
    label: "Edit Profile",
    description: "Display name, avatar, bio",
    href: "/profile",
    icon: PencilIcon,
    soon: false,
  },
  {
    label: "Inventory",
    description: "Your items, gifts & badges",
    href: "/dashboard/inventory",
    icon: GiftIcon,
    soon: false,
  },
  {
    label: "Wallet",
    description: "Balance & transactions",
    href: "/dashboard/wallet",
    icon: WalletIcon,
    soon: true,
  },
  {
    label: "Novel Dashboard",
    description: "Your stories & drafts",
    href: "/dashboard/novels",
    icon: BookIcon,
    soon: true,
  },
  {
    label: "Music Dashboard",
    description: "Tracks & albums",
    href: "/dashboard/music",
    icon: MusicIcon,
    soon: true,
  },
  {
    label: "Settings",
    description: "Account preferences",
    href: "/dashboard/settings",
    icon: SettingsIcon,
    soon: true,
  },
];

export function QuickActions() {
  return (
    <section aria-labelledby="actions-heading">
      <h2 id="actions-heading" className="text-sm font-semibold text-paper">
        Quick actions
      </h2>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {QUICK_ACTIONS.map((action) => {
          const Icon = action.icon;

          return (
            <Link
              key={action.label}
              href={action.href}
              className="group flex items-center gap-3 rounded-2xl border border-white/10 bg-surface/40 p-4 transition hover:-translate-y-0.5 hover:border-brand/45 hover:bg-surface/70"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/5 text-brand-soft transition group-hover:text-gold">
                <Icon className="size-5" />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm text-paper">
                  {action.label}
                </span>
                <span className="mt-0.5 block truncate text-[11px] text-muted">
                  {action.description}
                </span>
              </span>

              <span className="shrink-0 rounded-full border border-white/10 px-2 py-0.5 text-[9px] uppercase tracking-[0.2em] text-muted">
                {action.soon === false ? "New" : "Soon"}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
