import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const variants = {
  primary: "border-transparent bg-primary text-primary-foreground enabled:hover:bg-primary-hover",
  outline: "border-border bg-surface text-foreground enabled:hover:bg-surface-raised",
};

export type ButtonVariant = keyof typeof variants;
export type ButtonProps = ComponentProps<"button"> & { variant?: ButtonVariant };

export function Button({
  className,
  type = "button",
  variant = "primary",
  ...props
}: ButtonProps) {
  return (
    <button
      data-slot="button"
      type={type}
      className={cn(
        "inline-flex min-h-control items-center justify-center rounded-control border px-4 font-bold disabled:cursor-not-allowed disabled:opacity-60",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
