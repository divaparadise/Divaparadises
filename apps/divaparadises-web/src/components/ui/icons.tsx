import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

const baseProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: "false" as const,
};

export function MusicIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M9 17.5V6.2l10-2v11.3" />
      <circle cx="6.2" cy="17.6" r="2.8" />
      <circle cx="16.2" cy="15.5" r="2.8" />
    </svg>
  );
}

export function BookIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M4 5.2A2.2 2.2 0 0 1 6.2 3H20v13.5H6.2A2.2 2.2 0 0 0 4 18.7z" />
      <path d="M4 18.7A2.2 2.2 0 0 1 6.2 21H20v-4.5" />
      <path d="M8 7.5h8" />
    </svg>
  );
}

export function UsersIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M15.5 20v-1.4a4 4 0 0 0-4-4H6.5a4 4 0 0 0-4 4V20" />
      <circle cx="9" cy="7.2" r="3.4" />
      <path d="M21.5 20v-1.4a4 4 0 0 0-3-3.86" />
      <path d="M16.2 3.9a3.4 3.4 0 0 1 0 6.6" />
    </svg>
  );
}

export function WalletIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M3.2 7.6A2.6 2.6 0 0 1 5.8 5h11.4a3 3 0 0 1 3 3v8.4a3 3 0 0 1-3 3H5.8a2.6 2.6 0 0 1-2.6-2.6z" />
      <path d="M3.2 8.4h13.4" />
      <circle cx="16.8" cy="13.6" r="1.3" />
    </svg>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M4.5 12h14" />
      <path d="m12.5 6 6 6-6 6" />
    </svg>
  );
}

export function PlayIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M8.5 5.8 18 12l-9.5 6.2z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function MenuIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </svg>
  );
}

export function GridIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.6" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.6" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.6" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.6" />
    </svg>
  );
}

export function SettingsIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <circle cx="12" cy="12" r="3.1" />
      <path d="M19.2 14.6a1.6 1.6 0 0 0 .32 1.77l.06.06a1.9 1.9 0 1 1-2.69 2.69l-.06-.06a1.6 1.6 0 0 0-1.77-.32 1.6 1.6 0 0 0-.97 1.47V21a1.9 1.9 0 1 1-3.8 0v-.1a1.6 1.6 0 0 0-1.05-1.47 1.6 1.6 0 0 0-1.77.32l-.06.06a1.9 1.9 0 1 1-2.69-2.69l.06-.06a1.6 1.6 0 0 0 .32-1.77 1.6 1.6 0 0 0-1.47-.97H3a1.9 1.9 0 1 1 0-3.8h.1a1.6 1.6 0 0 0 1.47-1.05 1.6 1.6 0 0 0-.32-1.77l-.06-.06a1.9 1.9 0 1 1 2.69-2.69l.06.06a1.6 1.6 0 0 0 1.77.32H8.9a1.6 1.6 0 0 0 .97-1.47V3a1.9 1.9 0 1 1 3.8 0v.1a1.6 1.6 0 0 0 .97 1.47 1.6 1.6 0 0 0 1.77-.32l.06-.06a1.9 1.9 0 1 1 2.69 2.69l-.06.06a1.6 1.6 0 0 0-.32 1.77v.09a1.6 1.6 0 0 0 1.47.97H21a1.9 1.9 0 1 1 0 3.8h-.1a1.6 1.6 0 0 0-1.7 1.03z" />
    </svg>
  );
}

export function PencilIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M4 20h4l10.2-10.2a2.5 2.5 0 0 0-3.5-3.5L4.5 16.5z" />
      <path d="M13.4 7.1 17 10.7" />
    </svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M6 6l12 12" />
      <path d="M18 6 6 18" />
    </svg>
  );
}

export function GiftIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M4 11.2h16v8.3a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19.5z" />
      <path d="M3 7.6h18v3.6H3z" />
      <path d="M12 7.6V21" />
      <path d="M12 7.6C10.4 4.9 8.9 3.6 7.4 3.9 5.9 4.2 5.2 5.6 5.7 6.7c.5 1.1 2.9 1 6.3.9z" />
      <path d="M12 7.6c1.6-2.7 3.1-4 4.6-3.7 1.5.3 2.2 1.7 1.7 2.8-.5 1.1-2.9 1-6.3.9z" />
    </svg>
  );
}
