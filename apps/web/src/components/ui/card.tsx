import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export type CardProps = ComponentProps<"section">;

export function Card({ className, ...props }: CardProps) {
  return (
    <section
      data-slot="card"
      className={cn("rounded-panel border border-border bg-card text-card-foreground shadow-sm", className)}
      {...props}
    />
  );
}
