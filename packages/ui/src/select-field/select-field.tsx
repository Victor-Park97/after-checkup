import { useId, type ComponentPropsWithRef } from "react";
import { Icon } from "../icon/icon";

export type SelectFieldProps = {
  label: string;
  options: { value: string; label: string }[];
  placeholder?: string;
  error?: string;
} & Omit<ComponentPropsWithRef<"select">, "className" | "style" | "children">;

export function SelectField({ label, options, placeholder = "골라 주세요", error, id, ...rest }: SelectFieldProps) {
  const made = useId();
  const field = id ?? made;
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={field} className="text-caption font-medium text-text-sub">
        {label}
      </label>
      <div className="relative">
        <select
          {...rest}
          id={field}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${field}-error` : undefined}
          className={`min-h-control w-full cursor-pointer appearance-none rounded-control border bg-surface py-2 pr-12 pl-4 text-text transition-colors hover:border-primary ${error ? "border-danger" : "border-border-input"}`}
        >
          <option value="">{placeholder}</option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-text-sub">
          <Icon name="down" />
        </span>
      </div>
      {error && (
        <p id={`${field}-error`} className="text-caption text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
