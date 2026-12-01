"use client";

import Link from "next/link";
import { useState } from "react";

import { CloseIcon, MenuIcon } from "@/components/ui/icons";
import {
  authLinks,
  navLinks,
  SITE_NAME,
  SITE_TAGLINE,
} from "@/lib/site-content";

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/5 bg-ink/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-5 sm:h-20 sm:px-8">
        <Link href="#top" className="group flex items-center gap-3">
          <span className="relative grid size-10 place-items-center overflow-hidden rounded-xl border border-white/15 bg-gradient-to-br from-brand/40 via-accent/25 to-transparent">
            <span className="relative z-10 font-mono text-sm font-semibold text-gold">
              D
            </span>
            <span
              aria-hidden
              className="absolute inset-0 bg-brand/25 opacity-0 blur-md transition duration-300 group-hover:opacity-100"
            />
          </span>

          <span className="flex flex-col leading-none">
            <span className="text-xs font-semibold uppercase tracking-[0.34em] text-paper sm:text-sm">
              {SITE_NAME}
            </span>
            <span className="mt-1.5 text-[9px] uppercase tracking-[0.28em] text-muted">
              {SITE_TAGLINE}
            </span>
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="rounded-full px-4 py-2 text-sm text-muted transition duration-200 hover:bg-white/5 hover:text-paper"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {authLinks.map((link) =>
            link.emphasis ? (
              <Link
                key={link.label}
                href={link.href}
                className="rounded-full bg-paper px-5 py-2 text-sm font-medium text-ink transition hover:bg-gold"
              >
                {link.label}
              </Link>
            ) : (
              <Link
                key={link.label}
                href={link.href}
                className="rounded-full border border-white/10 px-5 py-2 text-sm text-muted transition hover:border-brand/50 hover:text-paper"
              >
                {link.label}
              </Link>
            ),
          )}
        </div>

        <button
          type="button"
          onClick={() => setIsOpen((open) => !open)}
          aria-expanded={isOpen}
          aria-controls="mobile-nav"
          aria-label="Toggle navigation"
          className="grid size-10 place-items-center rounded-xl border border-white/10 text-paper transition hover:border-brand/50 lg:hidden"
        >
          {isOpen ? (
            <CloseIcon className="size-5" />
          ) : (
            <MenuIcon className="size-5" />
          )}
        </button>
      </div>

      {isOpen ? (
        <div
          id="mobile-nav"
          className="border-t border-white/5 bg-ink/95 px-5 pb-5 pt-3 lg:hidden"
        >
          <nav aria-label="Mobile" className="flex flex-col">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="rounded-xl px-3 py-3 text-sm text-muted transition hover:bg-white/5 hover:text-paper"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="mt-3 flex gap-2">
            {authLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className={`flex-1 rounded-full px-4 py-2.5 text-center text-sm transition ${
                  link.emphasis
                    ? "bg-paper font-medium text-ink hover:bg-gold"
                    : "border border-white/10 text-muted hover:border-brand/50 hover:text-paper"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      ) : null}
    </header>
  );
}
