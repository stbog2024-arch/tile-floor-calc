import { useEffect, useRef, useState, type ReactNode } from "react";

export function Chip({
  active,
  children,
  onClick,
  title,
}: {
  active?: boolean;
  children: ReactNode;
  onClick?: () => void;
  title?: string;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-[7px] px-3 py-2 font-mono text-[11px] tracking-wide transition-colors ${
        active
          ? "bg-primary text-primary-foreground ring-1 ring-primary"
          : "bg-background text-foreground/70 ring-1 ring-line hover:ring-primary/50"
      }`}
    >
      {children}
    </button>
  );
}

export function SegGroup({ children, cols }: { children: ReactNode; cols: number }) {
  return (
    <div
      className="grid gap-1 rounded-[8px] bg-background p-1 ring-1 ring-line"
      style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
    >
      {children}
    </div>
  );
}

export function SegButton({
  active,
  children,
  onClick,
}: {
  active?: boolean;
  children: ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-[5px] py-1.5 font-mono text-[11px] tracking-wide transition-colors ${
        active ? "bg-primary text-primary-foreground" : "text-foreground/60 hover:bg-muted"
      }`}
    >
      {children}
    </button>
  );
}

export function FieldLabel({ children, hint }: { children: ReactNode; hint?: string | undefined }) {
  return (
    <span className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
      {children}
      {hint ? (
        <span
          title={hint}
          aria-label={hint}
          className="grid size-3.5 shrink-0 cursor-help place-items-center rounded-full ring-1 ring-line text-[8px] normal-case"
        >
          ?
        </span>
      ) : null}
    </span>
  );
}

export function NumField({
  label,
  value,
  onChange,
  suffix,
  hint,
  placeholder,
  min = 0,
  step = "any",
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  suffix?: string;
  hint?: string;
  placeholder?: string;
  min?: number;
  step?: string;
}) {
  const [draft, setDraft] = useState(value ? String(value) : "");
  const lastEmitted = useRef(value);

  useEffect(() => {
    if (value !== lastEmitted.current) {
      setDraft(value ? String(value) : "");
      lastEmitted.current = value;
    }
  }, [value]);

  const parsed = draft.trim() === "" ? 0 : Number(draft);
  const invalid = draft.trim() !== "" && (!isFinite(parsed) || parsed < min);

  return (
    <label className="block">
      <FieldLabel hint={hint}>{label}</FieldLabel>
      <span
        className={`flex items-center rounded-[8px] bg-background ring-1 focus-within:ring-2 ${
          invalid ? "ring-destructive" : "ring-line focus-within:ring-primary/60"
        }`}
      >
        <input
          type="number"
          inputMode="decimal"
          min={min}
          step={step}
          value={draft}
          placeholder={placeholder}
          aria-invalid={invalid}
          onChange={(e) => {
            const next = e.target.value;
            setDraft(next);
            const n = next.trim() === "" ? 0 : Number(next);
            const safe = isFinite(n) && n >= min ? n : 0;
            lastEmitted.current = safe;
            onChange(safe);
          }}
          className="w-full min-w-0 bg-transparent px-3 py-2.5 font-mono text-[15px] tabular-nums text-foreground outline-none placeholder:text-muted-foreground/60"
        />
        {suffix ? (
          <span className="pr-3 font-mono text-[11px] whitespace-nowrap text-muted-foreground">
            {suffix}
          </span>
        ) : null}
      </span>
      {invalid ? (
        <span className="mt-1 block font-mono text-[10px] text-destructive">
          Enter a number of {min} or more
        </span>
      ) : null}
    </label>
  );
}

export function TextField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <FieldLabel>{label}</FieldLabel>
      <input
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-[8px] bg-background px-3 py-2.5 font-mono text-[13px] text-foreground ring-1 ring-line outline-none focus:ring-2 focus:ring-primary/60"
      />
    </label>
  );
}

export function Collapsible({
  index,
  title,
  children,
  defaultOpen,
}: {
  index: string;
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  return (
    <details className="group" open={defaultOpen}>
      <summary className="flex cursor-pointer list-none items-center justify-between py-3">
        <span className="flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-foreground uppercase">
          <span className="font-mono text-[9px] text-primary">{index}</span> {title}
        </span>
        <span className="font-mono text-[11px] text-muted-foreground transition-transform group-open:rotate-90">
          ›
        </span>
      </summary>
      <div className="pb-4">{children}</div>
    </details>
  );
}
