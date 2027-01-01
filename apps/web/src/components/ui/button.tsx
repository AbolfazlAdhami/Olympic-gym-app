import type { ComponentProps } from "react";
import { cn } from "@/utils";

const variants = {
  primary: "border-transparent bg-primary text-primary-foreground shadow-[0_3px_0_var(--olympic-primary-pressed)] enabled:hover:bg-primary-hover enabled:active:bg-primary-hover enabled:active:shadow-none motion-safe:enabled:active:translate-y-0.5 disabled:shadow-none",
  outline: "border-input/70 bg-surface text-foreground shadow-sm enabled:hover:border-subtle enabled:hover:bg-surface-raised enabled:active:shadow-none",
};

const sizes = { default: "min-h-control px-4", large: "min-h-13 px-6" };

export type ButtonVariant = keyof typeof variants;
export type ButtonProps = ComponentProps<"button"> & { variant?: ButtonVariant; size?: keyof typeof sizes; busy?: boolean };

export function Button({
  className,
  type = "button",
  variant = "primary",
  size = "default",
  busy = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      data-slot="button"
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl border py-2 text-center font-bold leading-relaxed disabled:cursor-not-allowed disabled:opacity-60 aria-busy:disabled:opacity-85 motion-safe:transition-[background-color,border-color,box-shadow,opacity,translate] motion-safe:duration-200 motion-safe:ease-olympic",
        sizes[size],
        variants[variant],
        className,
      )}
      {...props}
      disabled={disabled || busy}
      aria-busy={busy || props["aria-busy"]}
    >
      {busy && <span aria-hidden="true" className="size-4 shrink-0 rounded-full border-2 border-current border-e-transparent motion-safe:animate-spin" />}
      {children}
    </button>
  );
}
