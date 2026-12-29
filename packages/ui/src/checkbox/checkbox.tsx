import type { ComponentPropsWithRef } from "react";

export type CheckboxProps = { label: string } & Omit<ComponentPropsWithRef<"input">, "className" | "style" | "children" | "type">;

export function Checkbox({ label, ...rest }: CheckboxProps) {
  return (
    <label className="inline-flex min-h-touch cursor-pointer items-center gap-2 pr-3">
      <input {...rest} type="checkbox" className="size-5 cursor-pointer accent-primary" />
      {label}
    </label>
  );
}
