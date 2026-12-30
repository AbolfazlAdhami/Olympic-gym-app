import type { ReactNode } from "react";
import { Input, type InputProps } from "./input";

export type InputFieldProps = InputProps & {
  id: string;
  label: ReactNode;
  error?: string;
};

export function InputField({ id, label, error, "aria-describedby": describedBy, "aria-invalid": invalid, ...input }: InputFieldProps) {
  const errorId = error ? `${id}-error` : undefined;
  const description = [describedBy, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="grid gap-1" data-slot="input-field">
      <label htmlFor={id}>{label}</label>
      <Input {...input} id={id} aria-describedby={description} aria-invalid={error ? true : invalid} />
      {error && <p id={errorId} className="text-sm text-primary-text">{error}</p>}
    </div>
  );
}
