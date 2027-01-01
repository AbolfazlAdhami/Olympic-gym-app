import type { ComponentProps } from "react";
import { cn } from "@/utils";

export type FormMessageProps = Omit<ComponentProps<"p">, "role"> & { tone?: "status" | "error" };

export function FormMessage({ tone = "status", className, ...props }: FormMessageProps) {
  return (
    <p
      {...props}
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-xl border-s-2 px-4 py-2.5 text-sm motion-safe:animate-form-feedback",
        tone === "error" ? "border-form-error bg-form-error/10 text-form-error" : "border-primary bg-primary-muted text-foreground",
        className,
      )}
    />
  );
}
