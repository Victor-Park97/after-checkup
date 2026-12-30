import { useId, type ComponentPropsWithRef } from "react";

export type TextFieldProps = {
  label: string;
  unit?: string;
  /** 칸 아래의 설명. 오류가 있으면 오류와 함께 보인다. */
  hint?: string;
  error?: string;
} & Omit<ComponentPropsWithRef<"input">, "className" | "style" | "children">;

export function TextField({ label, unit, hint, error, id, ...rest }: TextFieldProps) {
  const made = useId();
  const field = id ?? made;
  const described = [unit && `${field}-unit`, hint && `${field}-hint`, error && `${field}-error`].filter(Boolean).join(" ");
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={field} className="text-caption font-medium text-text-sub">
        {label}
      </label>
      <div className="relative">
        <input
          {...rest}
          id={field}
          aria-invalid={error ? true : undefined}
          aria-describedby={described || undefined}
          className={`min-h-control w-full rounded-control border bg-surface py-2 pl-4 text-text tabular-nums transition-colors hover:border-primary ${unit ? "pr-32" : "pr-4"} ${error ? "border-danger" : "border-border-input"}`}
        />
        {unit && (
          <span id={`${field}-unit`} className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-caption text-text-sub">
            {unit}
          </span>
        )}
      </div>
      {hint && (
        <p id={`${field}-hint`} className="text-caption text-text-sub">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${field}-error`} className="text-caption text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
