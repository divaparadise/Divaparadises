import type { ChangeEvent, ReactNode } from "react";

export const AUTH_INPUT_CLASS =
  "w-full rounded-xl border border-line bg-surface/60 px-4 py-3 text-sm text-paper placeholder:text-muted/50 outline-none transition focus:border-brand/60 focus:bg-surface focus:ring-2 focus:ring-brand/25 disabled:opacity-60";

export const AUTH_LABEL_CLASS =
  "text-[10px] uppercase tracking-[0.3em] text-muted";

type AuthFieldProps = {
  id: string;
  label: string;
  hint?: ReactNode;
  children: ReactNode;
};

/** ห่อ label + control ให้ทุกฟิลด์หน้าตาเหมือนกัน */
export function AuthField({ id, label, hint, children }: AuthFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className={AUTH_LABEL_CLASS}>
        {label}
      </label>
      {children}
      {hint ? <span className="text-[11px] leading-relaxed text-muted/70">{hint}</span> : null}
    </div>
  );
}

export function AuthInput({
  id,
  type = "text",
  value,
  onChange,
  placeholder,
  autoComplete,
  required,
  minLength,
  maxLength,
  disabled,
  inputMode,
  pattern,
  ariaDescribedBy,
}: {
  id: string;
  type?: string;
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  disabled?: boolean;
  inputMode?: "text" | "email" | "tel" | "numeric";
  pattern?: string;
  ariaDescribedBy?: string;
}) {
  return (
    <input
      id={id}
      name={id}
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      autoComplete={autoComplete}
      required={required}
      minLength={minLength}
      maxLength={maxLength}
      disabled={disabled}
      inputMode={inputMode}
      pattern={pattern}
      aria-describedby={ariaDescribedBy}
      className={AUTH_INPUT_CLASS}
    />
  );
}

export function AuthSelect({
  id,
  value,
  onChange,
  options,
  disabled,
}: {
  id: string;
  value: string;
  onChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  options: ReadonlyArray<{ value: string; label: string }>;
  disabled?: boolean;
}) {
  return (
    <select
      id={id}
      name={id}
      value={value}
      onChange={onChange}
      disabled={disabled}
      className={`${AUTH_INPUT_CLASS} appearance-none bg-[length:16px] bg-[right_0.9rem_center] bg-no-repeat pr-10`}
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23a8a2c2' stroke-width='1.7'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
      }}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value} className="bg-surface text-paper">
          {option.label}
        </option>
      ))}
    </select>
  );
}

export const AUTH_PRIMARY_BUTTON_CLASS =
  "inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand via-brand-soft to-brand px-6 py-3 text-sm font-medium text-ink shadow-[0_18px_45px_-20px_rgba(168,85,247,0.9)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/70 focus-visible:ring-offset-2 focus-visible:ring-offset-ink-soft disabled:cursor-not-allowed disabled:opacity-60";

export const AUTH_GHOST_BUTTON_CLASS =
  "inline-flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-surface/60 px-6 py-3 text-sm text-paper transition hover:border-brand/50 hover:bg-surface";
