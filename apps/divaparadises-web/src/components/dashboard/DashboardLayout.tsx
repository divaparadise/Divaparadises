"use client";

import Link from "next/link";
import {
  useState,
  type ComponentType,
  type ReactNode,
  type SVGProps,
} from "react";

import {
  BookIcon,
  CloseIcon,
  GiftIcon,
  GridIcon,
  MenuIcon,
  MusicIcon,
  SettingsIcon,
  UsersIcon,
  WalletIcon,
} from "@/components/ui/icons";

type NavItem = {
  label: string;
  href: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  active?: boolean;
};

const NAV_ITEMS: NavItem[] = [
  { label: "Overview", href: "/dashboard", icon: GridIcon },
  { label: "Profile", href: "/profile", icon: UsersIcon },
  { label: "Inventory", href: "/dashboard/inventory", icon: GiftIcon },
  { label: "Wallet", href: "/dashboard/wallet", icon: WalletIcon },
  { label: "Novels", href: "/dashboard/novels", icon: BookIcon },
  { label: "Music", href: "/dashboard/music", icon: MusicIcon },
  { label: "Settings", href: "/dashboard/settings", icon: SettingsIcon },
];

/** เมนู Admin — แสดงเฉพาะ staff (การบังคับสิทธิ์จริงอยู่ที่ server /admin) */
const ADMIN_ITEM: NavItem = { label: "Admin", href: "/admin", icon: UsersIcon };

type DashboardLayoutProps = {
  header: ReactNode;
  children: ReactNode;
  /** path ที่ถือว่า active (default: /dashboard) */
  activePath?: string;
  /** true = แสดงเมนู Admin (เฉพาะ staff) */
  isStaff?: boolean;
};

/**
 * Dashboard shell — responsive 3 โหมด
 * - mobile (<md)   : drawer + backdrop (เปิดจาก hamburger)
 * - tablet (md–lg) : sidebar แบบ rail (icon-only) + toggle ขยายเป็น w-64
 * - desktop (≥lg)  : sidebar เต็ม (w-64)
 */
export function DashboardLayout({
  header,
  children,
  activePath = "/dashboard",
  isStaff = false,
}: DashboardLayoutProps) {
  const navItems = isStaff
    ? [...NAV_ITEMS.slice(0, -1), ADMIN_ITEM, NAV_ITEMS[NAV_ITEMS.length - 1]]
    : NAV_ITEMS;
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const [isRailExpanded, setRailExpanded] = useState(false);

  const labelClass = `${isDrawerOpen ? "block" : "hidden"} ${
    isRailExpanded ? "md:block" : "md:hidden"
  } lg:block`;

  return (
    <div className="relative flex flex-1 flex-col bg-ink">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          background:
            "radial-gradient(ellipse 60% 45% at 15% 0%, rgba(88,28,135,0.35), transparent 70%), radial-gradient(ellipse 50% 40% at 95% 100%, rgba(244,114,182,0.12), transparent 65%)",
        }}
      />

      <div
        aria-hidden
        onClick={() => setDrawerOpen(false)}
        className={`fixed inset-0 z-40 bg-ink/70 backdrop-blur-sm transition-opacity lg:hidden ${
          isDrawerOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/5 bg-ink-soft/95 backdrop-blur-xl transition-[transform,width] duration-300 ${
          isDrawerOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0 ${isRailExpanded ? "md:w-64" : "md:w-20"} lg:w-64`}
      >
        <div className="flex h-16 items-center justify-between gap-2 border-b border-white/5 px-4 sm:h-20">
          <Link href="/" className="flex items-center gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-white/15 bg-gradient-to-br from-brand/40 via-accent/25 to-transparent font-mono text-xs font-semibold text-gold">
              D
            </span>
            <span className={`flex-col leading-none ${labelClass}`}>
              <span className="text-[11px] font-semibold uppercase tracking-[0.3em] text-paper">
                Divaparadises
              </span>
              <span className="mt-1 text-[9px] uppercase tracking-[0.25em] text-muted">
                User Area
              </span>
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close menu"
            className="grid size-8 shrink-0 place-items-center rounded-lg border border-white/10 text-muted transition hover:text-paper lg:hidden"
          >
            <CloseIcon className="size-4" />
          </button>
        </div>

        <nav aria-label="Dashboard" className="flex flex-1 flex-col gap-1 overflow-y-auto p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.href === activePath;

            return (
              <Link
                key={item.label}
                href={item.href}
                title={item.label}
                aria-current={isActive ? "page" : undefined}
                onClick={() => setDrawerOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                  isActive
                    ? "border border-brand/40 bg-brand/10 text-paper"
                    : "border border-transparent text-muted hover:bg-white/5 hover:text-paper"
                }`}
              >
                <Icon
                  className={`size-5 shrink-0 ${isActive ? "text-brand-soft" : ""}`}
                />
                <span className={labelClass}>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/5 p-3">
          <form action="/api/auth/logout" method="post">
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-paper transition hover:border-brand/50 hover:bg-white/10"
            >
              <span className={labelClass}>Logout</span>
              <CloseIcon
                className={`size-4 ${isDrawerOpen || isRailExpanded ? "hidden" : "md:block"} lg:hidden`}
              />
            </button>
          </form>
        </div>
      </aside>

      <div className="flex flex-1 flex-col md:pl-20 lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-white/5 bg-ink/80 backdrop-blur-xl">
          <div className="flex items-center gap-3 px-4 py-3 sm:px-6 lg:px-10">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              aria-expanded={isDrawerOpen}
              className="grid size-9 shrink-0 place-items-center rounded-xl border border-white/10 text-paper transition hover:border-brand/50 lg:hidden"
            >
              <MenuIcon className="size-5" />
            </button>

            <button
              type="button"
              onClick={() => setRailExpanded((value) => !value)}
              aria-label="Toggle sidebar"
              aria-expanded={isRailExpanded}
              className="hidden size-9 shrink-0 place-items-center rounded-xl border border-white/10 text-paper transition hover:border-brand/50 md:grid lg:hidden"
            >
              <MenuIcon className="size-5" />
            </button>

            <div className="min-w-0 flex-1">{header}</div>
          </div>
        </header>

        <main className="flex-1 px-4 pb-10 pt-6 sm:px-6 lg:px-10">{children}</main>
      </div>
    </div>
  );
}
