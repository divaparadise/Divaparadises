import Link from "next/link";

import {
  COPYRIGHT_YEAR,
  footerLinks,
  SITE_NAME,
  SITE_TAGLINE,
} from "@/lib/site-content";

export function Footer() {
  return (
    <footer className="border-t border-white/5 bg-ink-soft/60 px-5 py-12 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.34em] text-paper">
              {SITE_NAME}
            </p>
            <p className="mt-2 text-[10px] uppercase tracking-[0.28em] text-brand-soft">
              {SITE_TAGLINE}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Music, novels, community and digital ecosystems — one creative
              universe for creators and fans.
            </p>
          </div>

          <nav aria-label="Footer" className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
            {footerLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-muted transition hover:text-paper"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-white/5 pt-6 text-[11px] text-muted/70 sm:flex-row sm:items-center sm:justify-between">
          <p>© {COPYRIGHT_YEAR} Divaparadises.com — All rights reserved.</p>
          <p>Built with Next.js · Tailwind CSS</p>
        </div>
      </div>
    </footer>
  );
}
