"use client";

import { Check, ChevronDown, Globe } from "lucide-react";
import type { ComponentType, KeyboardEvent } from "react";
import { useEffect, useRef, useState } from "react";

import AU from "country-flag-icons/react/3x2/AU";
import CN from "country-flag-icons/react/3x2/CN";
import GB from "country-flag-icons/react/3x2/GB";
import ID from "country-flag-icons/react/3x2/ID";
import IN from "country-flag-icons/react/3x2/IN";
import JP from "country-flag-icons/react/3x2/JP";
import KR from "country-flag-icons/react/3x2/KR";
import MY from "country-flag-icons/react/3x2/MY";
import PH from "country-flag-icons/react/3x2/PH";
import SG from "country-flag-icons/react/3x2/SG";
import TH from "country-flag-icons/react/3x2/TH";
import TW from "country-flag-icons/react/3x2/TW";
import US from "country-flag-icons/react/3x2/US";
import VN from "country-flag-icons/react/3x2/VN";

type FlagComponent = ComponentType<{ className?: string }>;

type Country = {
  code: string;
  label: string;
  Flag: FlagComponent | null;
};

export const COUNTRIES: readonly Country[] = [
  { code: "TH", label: "Thailand", Flag: TH },
  { code: "SG", label: "Singapore", Flag: SG },
  { code: "JP", label: "Japan", Flag: JP },
  { code: "KR", label: "South Korea", Flag: KR },
  { code: "CN", label: "China", Flag: CN },
  { code: "TW", label: "Taiwan", Flag: TW },
  { code: "VN", label: "Vietnam", Flag: VN },
  { code: "ID", label: "Indonesia", Flag: ID },
  { code: "MY", label: "Malaysia", Flag: MY },
  { code: "PH", label: "Philippines", Flag: PH },
  { code: "IN", label: "India", Flag: IN },
  { code: "AU", label: "Australia", Flag: AU },
  { code: "GB", label: "United Kingdom", Flag: GB },
  { code: "US", label: "United States", Flag: US },
  { code: "OTHER", label: "Other", Flag: null },
];

/** ชื่อเต็มของประเทศจาก ISO code (ใช้บันทึกลง profile) */
export function getCountryLabel(code: string): string {
  return COUNTRIES.find((country) => country.code === code)?.label ?? code;
}

const TRIGGER_CLASS =
  "flex w-full items-center gap-3 rounded-xl border border-[#27272A] bg-[#09090B] px-4 py-3 text-sm text-white outline-none transition focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/25 disabled:opacity-60";

type CountrySelectProps = {
  id: string;
  value: string;
  onChange: (code: string) => void;
  disabled?: boolean;
};

/**
 * Country selector พร้อมธงประเทศ (SVG — แสดงผลได้ทุกแพลตฟอร์ม รวม Windows)
 * ---------------------------------------------------------------------------
 * - เป็น listbox ที่ควบคุมด้วยคีย์บอร์ด: Tab / Enter / Space / Arrow / Home / End / Escape
 * - ปิดเมื่อคลิกด้านนอก หรือ Tab ออกจากคอมพอเนนต์
 */
export function CountrySelect({ id, value, onChange, disabled }: CountrySelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const selected = COUNTRIES.find((country) => country.code === value) ?? COUNTRIES[0];
  const SelectedFlag = selected.Flag;

  const keyword = search.trim().toLowerCase();
  const filtered = keyword
    ? COUNTRIES.filter(
        (country) =>
          country.label.toLowerCase().includes(keyword) ||
          country.code.toLowerCase().includes(keyword),
      )
    : COUNTRIES;

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);

    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [open]);

  function focusFirstOption() {
    requestAnimationFrame(() => {
      listRef.current?.querySelector<HTMLLIElement>('[role="option"]')?.focus();
    });
  }

  function openList() {
    setOpen(true);
    setSearch("");
    requestAnimationFrame(() => searchRef.current?.focus());
  }

  function select(code: string) {
    onChange(code);
    setOpen(false);
    buttonRef.current?.focus();
  }

  function handleTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openList();
    }
  }

  function handleListKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    const items = Array.from(
      listRef.current?.querySelectorAll<HTMLLIElement>('[role="option"]') ?? [],
    );

    if (items.length === 0) return;

    const currentIndex = items.indexOf(document.activeElement as HTMLLIElement);

    if (event.key === "ArrowDown") {
      event.preventDefault();
      items[(currentIndex + 1) % items.length]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      items[(currentIndex - 1 + items.length) % items.length]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      items[0]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      items[items.length - 1]?.focus();
    } else if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      buttonRef.current?.focus();
    } else if (event.key === "Tab") {
      setOpen(false);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      const code = (document.activeElement as HTMLElement | null)?.dataset.code;
      if (code) select(code);
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={buttonRef}
        id={id}
        type="button"
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={handleTriggerKeyDown}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-listbox`}
        aria-label="Country"
        className={TRIGGER_CLASS}
      >
        {SelectedFlag ? (
          <SelectedFlag className="size-5 shrink-0" />
        ) : (
          <Globe className="size-5 shrink-0 text-[#A1A1AA]" />
        )}
        <span className="truncate">{selected.label}</span>
        <ChevronDown className="ml-auto size-4 shrink-0 text-[#A1A1AA]" />
      </button>

      {open ? (
        <div className="absolute z-50 mt-2 w-full overflow-hidden rounded-xl border border-[#27272A] bg-[#111827] shadow-2xl">
          <div className="border-b border-[#27272A] p-2">
            <input
              ref={searchRef}
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "ArrowDown") {
                  event.preventDefault();
                  focusFirstOption();
                } else if (event.key === "Escape") {
                  event.preventDefault();
                  setOpen(false);
                  buttonRef.current?.focus();
                } else if (event.key === "Enter") {
                  event.preventDefault();
                  const firstCode = listRef.current?.querySelector<HTMLLIElement>(
                    '[role="option"]',
                  )?.dataset.code;
                  if (firstCode) select(firstCode);
                }
              }}
              placeholder="Search countries..."
              aria-label="Search countries"
              className="w-full rounded-lg border border-[#27272A] bg-[#09090B] px-3 py-2 text-sm text-white placeholder:text-[#A1A1AA]/60 outline-none transition focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/25"
            />
          </div>

          {filtered.length === 0 ? (
            <p className="px-3 py-3 text-sm text-[#A1A1AA]">No countries found.</p>
          ) : (
            <ul
              ref={listRef}
              id={`${id}-listbox`}
              role="listbox"
              aria-label="Country"
              onKeyDown={handleListKeyDown}
              className="max-h-60 overflow-auto p-1"
            >
              {filtered.map(({ code, label, Flag }) => (
                <li
                  key={code}
                  role="option"
                  aria-selected={code === value}
                  data-code={code}
                  tabIndex={-1}
                  onClick={() => select(code)}
                  className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-white outline-none hover:bg-[#1F2937] focus-visible:bg-[#1F2937]"
                >
                  {Flag ? (
                    <Flag className="size-5 shrink-0" />
                  ) : (
                    <Globe className="size-5 shrink-0 text-[#A1A1AA]" />
                  )}
                  <span className="truncate">{label}</span>
                  {code === value ? <Check className="ml-auto size-4 text-[#8B5CF6]" /> : null}
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}