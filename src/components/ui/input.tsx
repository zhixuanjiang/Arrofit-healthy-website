import type { ComponentProps } from "react";

export function Input({
  className = "",
  ...props
}: ComponentProps<"input">) {
  return (
    <input
      className={`h-12 w-full rounded-xl border border-border bg-surface px-4 text-sm text-foreground shadow-[var(--shadow-sm)] outline-none transition placeholder:text-muted/70 focus:border-accent/40 focus:ring-2 focus:ring-ring ${className}`}
      {...props}
    />
  );
}

