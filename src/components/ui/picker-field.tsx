"use client";

import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export function PickerField({
  value,
  placeholder,
  textAlign = "start",
  className = "",
  ...props
}: Omit<ComponentProps<"button">, "children"> & {
  value?: string;
  placeholder?: string;
  /** Center the value/placeholder; chevron stays on the right. */
  textAlign?: "start" | "center";
}) {
  const centered = textAlign === "center";
  return (
    <button
      type="button"
      className={cn(
        "relative flex h-12 w-full items-center rounded-xl border border-border bg-surface text-sm shadow-[var(--shadow-sm)] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        centered ? "justify-center px-10" : "justify-between px-4",
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          "min-w-0 truncate",
          centered && "text-center",
          value ? "text-foreground" : "text-muted/70",
        )}
      >
        {value ?? placeholder ?? ""}
      </span>
      <span
        className={cn(
          "text-muted",
          centered
            ? "pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
            : "shrink-0",
        )}
      >
        ▾
      </span>
    </button>
  );
}
