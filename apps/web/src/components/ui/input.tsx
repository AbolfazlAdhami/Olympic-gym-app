import type { ComponentProps } from "react";
import { cn } from "@/utils";
import { controlClassName } from "./form-field";

export type InputProps = ComponentProps<"input">;

export function Input({ className, ...props }: InputProps) {
  return (
    <input
      data-slot="input"
      className={cn(controlClassName, className)}
      {...props}
    />
  );
}
