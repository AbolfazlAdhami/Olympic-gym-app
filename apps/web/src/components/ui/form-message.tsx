import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export type FormMessageProps = Omit<ComponentProps<"p">, "role"> & { tone?: "status" | "error" };

export function FormMessage({ tone = "status", className, ...props }: FormMessageProps) {
  return <p {...props} role={tone === "error" ? "alert" : "status"} className={cn(tone === "error" && "text-primary-text", className)} />;
}
