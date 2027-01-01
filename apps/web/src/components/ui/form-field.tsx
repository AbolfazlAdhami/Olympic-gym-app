import type { ReactNode } from "react";
import { cn } from "@/utils";

export const controlClassName = cn(
  "min-h-12 w-full min-w-0 rounded-xl border border-input/70 bg-background px-3.5 text-base text-foreground shadow-sm placeholder:text-muted-foreground/90",
  "enabled:hover:border-subtle enabled:focus:border-primary enabled:focus:ring-2 enabled:focus:ring-primary/25 focus-visible:outline-offset-2",
  "aria-invalid:border-form-error aria-invalid:enabled:hover:border-form-error aria-invalid:enabled:focus:border-form-error aria-invalid:enabled:focus:ring-form-error/20",
  "disabled:cursor-not-allowed disabled:opacity-60 motion-safe:transition-[background-color,border-color,box-shadow,opacity] motion-safe:duration-200 motion-safe:ease-olympic",
);

export type FieldLabelProps = { id: string; label: ReactNode; hint?: ReactNode; error?: string };

type FieldAttributes = { "aria-describedby"?: string; "aria-invalid"?: boolean | "true" | "false" | "grammar" | "spelling" };

export function FormField({ id, label, hint, error, "aria-describedby": describedBy, "aria-invalid": invalid, children }: FieldLabelProps & FieldAttributes & { children: (attributes: FieldAttributes) => ReactNode }) {
  const errorId = error ? `${id}-error` : undefined;
  const hintId = hint ? `${id}-hint` : undefined;
  const description = [describedBy, errorId, hintId].filter(Boolean).join(" ") || undefined;
  const labelColor = error ? "text-form-error" : "group-focus-within/field:text-primary-text";

  return (
    <div className="group/field grid min-w-0 content-start gap-1.5" data-slot="input-field">
      <label className={cn("w-fit text-sm font-bold motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-olympic", labelColor)} htmlFor={id}>
        {label}
      </label>
      {children({ "aria-describedby": description, "aria-invalid": error ? true : invalid })}
      {error && (
        <p id={errorId} className="text-sm text-form-error motion-safe:animate-form-feedback">
          {error}
        </p>
      )}
      {hint && (
        <p id={hintId} className="text-sm text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  );
}
