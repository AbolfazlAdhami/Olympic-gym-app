import type { ComponentProps } from "react";
import { cn } from "@/utils";
import { controlClassName, FormField, type FieldLabelProps } from "./form-field";
import { Input, type InputProps } from "./input";

export type InputFieldProps = InputProps & FieldLabelProps;
export type SelectFieldProps = ComponentProps<"select"> & FieldLabelProps;
export type TextareaFieldProps = ComponentProps<"textarea"> & FieldLabelProps;

export function InputField({ id, label, hint, error, "aria-describedby": describedBy, "aria-invalid": invalid, ...input }: InputFieldProps) {
  return (
    <FormField id={id} label={label} hint={hint} error={error} aria-describedby={describedBy} aria-invalid={invalid}>
      {(attributes) => <Input {...input} id={id} {...attributes} />}
    </FormField>
  );
}

export function SelectField({ id, label, hint, error, className, "aria-describedby": describedBy, "aria-invalid": invalid, ...select }: SelectFieldProps) {
  const singleLine = !select.multiple && (select.size ?? 1) <= 1;
  return (
    <FormField id={id} label={label} hint={hint} error={error} aria-describedby={describedBy} aria-invalid={invalid}>
      {(attributes) => (
        <div className="relative" dir={select.dir}>
          <select {...select} id={id} className={cn(controlClassName, singleLine && "peer appearance-none pe-11 enabled:cursor-pointer forced-colors:appearance-auto forced-colors:pe-3", className)} {...attributes} />
          {singleLine && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-px inset-e-px grid w-9 place-items-center rounded-e-xl border-s border-border bg-surface-raised text-muted-foreground peer-focus:bg-primary-muted peer-focus:text-primary-text peer-disabled:opacity-60 forced-colors:hidden motion-safe:transition-[background-color,color,opacity] motion-safe:duration-200 motion-safe:ease-olympic motion-safe:peer-open:[&>span]:translate-y-0.5 motion-safe:peer-open:[&>span]:rotate-[225deg]"
            >
              <span className="size-2 -translate-y-0.5 rotate-45 border-r-2 border-b-2 border-current motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-olympic" />
            </span>
          )}
        </div>
      )}
    </FormField>
  );
}

export function TextareaField({ id, label, hint, error, className, "aria-describedby": describedBy, "aria-invalid": invalid, ...textarea }: TextareaFieldProps) {
  return (
    <FormField id={id} label={label} hint={hint} error={error} aria-describedby={describedBy} aria-invalid={invalid}>
      {(attributes) => <textarea {...textarea} id={id} className={cn(controlClassName, "resize-y py-3", className)} {...attributes} />}
    </FormField>
  );
}
