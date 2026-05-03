"use client";

import type { ComponentProps, PointerEvent } from "react";
import { useCallback, useId, useRef, useState } from "react";

type Ripple = { id: number; x: number; y: number; size: number };

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  ripple = false,
  onPointerDown,
  children,
  ...props
}: ComponentProps<"button"> & {
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md";
  /** Material-style ripple on press (shopping-website) */
  ripple?: boolean;
}) {
  const uid = useId();
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const counter = useRef(0);

  const spawnRipple = useCallback(
    (e: PointerEvent<HTMLButtonElement>) => {
      if (!ripple || e.button !== 0) return;
      const el = e.currentTarget;
      const rect = el.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const x = e.clientX - rect.left - size / 2;
      const y = e.clientY - rect.top - size / 2;
      const id = counter.current++;
      setRipples((r) => [...r, { id, x, y, size }]);
      window.setTimeout(() => {
        setRipples((r) => r.filter((item) => item.id !== id));
      }, 600);
    },
    [ripple],
  );

  const base =
    "relative inline-flex items-center justify-center overflow-hidden rounded-full font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-50 disabled:pointer-events-none";
  const sizes =
    size === "sm" ? "h-10 px-4 text-sm" : "h-12 px-5 text-sm";
  const variants = {
    primary:
      "bg-accent text-white shadow-sm hover:bg-accent-2 active:scale-[0.99]",
    secondary:
      "bg-surface-2 text-foreground border border-border hover:bg-surface active:scale-[0.99]",
    ghost:
      "bg-transparent text-foreground hover:bg-surface-2/70 active:scale-[0.99]",
  } as const;

  return (
    <button
      type="button"
      className={`${base} ${sizes} ${variants[variant]} ${className}`}
      onPointerDown={(e) => {
        spawnRipple(e);
        onPointerDown?.(e);
      }}
      {...props}
    >
      {ripple &&
        ripples.map((r) => (
          <span
            key={`${uid}-${r.id}`}
            className="app-ripple-effect"
            style={{
              width: r.size,
              height: r.size,
              left: r.x,
              top: r.y,
            }}
          />
        ))}
      <span className="relative z-10 inline-flex items-center justify-center gap-2">
        {children}
      </span>
    </button>
  );
}
