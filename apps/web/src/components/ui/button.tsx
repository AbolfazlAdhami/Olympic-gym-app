import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Button({
  className,
  type = "button",
  variant = "primary",
  ...props
}: ComponentProps<"button"> & { variant?: "primary" | "outline" }) {
  return (
    <button
      data-slot="button"
      type={type}
      className={cn(
        "inline-flex min-h-control items-center justify-center rounded-control border px-4 font-bold disabled:cursor-not-allowed disabled:opacity-60",
        variant === "primary"
          ? "border-transparent bg-primary text-primary-foreground enabled:hover:bg-primary-hover"
          : "border-border bg-surface text-foreground enabled:hover:bg-surface-raised",
        className,
      )}
      {...props}
    />
  );
}
