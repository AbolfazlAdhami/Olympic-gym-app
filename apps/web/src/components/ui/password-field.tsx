"use client";

import { useState } from "react";
import { cn } from "@/utils";
import { FormField } from "./form-field";
import { Input } from "./input";
import type { InputFieldProps } from "./input-field";

export type PasswordFieldProps = Omit<InputFieldProps, "type" | "dir">;

export function PasswordField({
  id, label, hint, error, className, "aria-describedby": describedBy, "aria-invalid": invalid, ...input
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <FormField id={id} label={label} hint={hint} error={error} aria-describedby={describedBy} aria-invalid={invalid}>
      {(attributes) => (
        <div className="relative">
          <Input {...input} id={id} dir="ltr" type={visible ? "text" : "password"} className={cn("pl-23", className)} {...attributes} />
          <button
            type="button"
            aria-controls={id}
            disabled={input.disabled}
            className={cn(
              "absolute inset-y-0.5 end-0.5 w-19 rounded-lg px-1 text-xs font-bold enabled:hover:bg-primary-muted disabled:opacity-60 motion-safe:transition-[background-color,color,opacity,scale] motion-safe:duration-200 motion-safe:ease-olympic motion-safe:enabled:active:scale-95",
              visible ? "bg-primary-muted text-primary-text" : "bg-surface-raised text-foreground",
            )}
            onClick={() => setVisible((previous) => !previous)}
          >
            {visible ? "پنهان کردن" : "نمایش رمز"}
          </button>
        </div>
      )}
    </FormField>
  );
}
