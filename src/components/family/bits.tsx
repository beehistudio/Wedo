import { Eye, EyeClosed } from "lucide-react";
import { useState, type ReactNode } from "react";

export function Mark({ className = "size-9" }: { className?: string }) {
  return (
    <img src="/wedo-logo.png" alt="" className={`object-contain ${className}`} aria-hidden="true" />
  );
}

export function Boot() {
  return (
    <main className="grid min-h-dvh place-items-center bg-paper px-6 text-ink">
      <div className="text-center">
        <Mark className="mx-auto size-20" />
        <p className="mt-4 text-sm text-muted">Đang mở sổ việc…</p>
      </div>
    </main>
  );
}

export function Face({
  name,
  avatar,
  className = "size-12",
  round = false,
}: {
  name: string;
  avatar?: string | null;
  className?: string;
  round?: boolean;
}) {
  const shape = round ? "rounded-full" : "rounded-2xl";
  if (avatar) return <img src={avatar} alt="" className={`${className} ${shape} object-cover`} />;
  return (
    <span className={`grid place-items-center ${shape} bg-sage-soft font-semibold text-sage ${className}`}>
      {(name || "?").slice(0, 1).toUpperCase()}
    </span>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="block">
      <span className="mb-1.5 block text-sm font-medium text-ink">{label}</span>
      {children}
    </div>
  );
}

export const fieldClass =
  "h-12 w-full rounded-2xl border border-line bg-surface px-3 text-base text-ink outline-none placeholder:text-muted focus:border-sage";

export function SecretField({
  label,
  value,
  onChange,
  autoComplete,
  placeholder,
  required,
  minLength,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete?: string;
  placeholder?: string;
  required?: boolean;
  minLength?: number;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Field label={label}>
      <div className="relative">
        <input
          className={`${fieldClass} pr-12`}
          type={open ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete={autoComplete}
          placeholder={placeholder}
          required={required}
          minLength={minLength}
        />
        <button
          type="button"
          aria-label={open ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
          aria-pressed={open}
          onClick={() => setOpen((shown) => !shown)}
          className="absolute top-1 right-1 grid size-10 place-items-center rounded-xl text-muted"
        >
          {open ? <Eye className="size-5" /> : <EyeClosed className="size-5" />}
        </button>
      </div>
    </Field>
  );
}

export function Chip({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`h-10 shrink-0 rounded-full px-3 text-sm font-medium transition-colors ${
        active ? "bg-sage text-surface" : "bg-surface text-ink ring-1 ring-line"
      }`}
    >
      {children}
    </button>
  );
}
