import type { InputHTMLAttributes } from "react";

type AuthInputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string[];
};

export function AuthInput({ label, error, ...props }: AuthInputProps) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs text-muted">{label}</label>
      <input
        {...props}
        className={`w-full rounded-xl border bg-ink px-4 py-3 text-sm text-paper outline-none transition focus:border-brand/60 ${
          error ? "border-rose/50" : "border-white/10"
        }`}
      />
      {error ? (
        <p className="text-[10px] text-rose">{error.join(", ")}</p>
      ) : null}
    </div>
  );
}
