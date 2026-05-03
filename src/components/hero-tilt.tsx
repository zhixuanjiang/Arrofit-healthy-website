"use client";

import type { CSSProperties } from "react";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";

type HeroTiltProps = {
  className?: string;
  children: React.ReactNode;
};

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

export function HeroTilt({ className, children }: HeroTiltProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const raf = useRef<number | null>(null);
  const target = useRef({ rx: 0, ry: 0, sx: 0, sy: 0, hx: 50, hy: 40, mx: 0, my: 0 });
  const current = useRef({ rx: 0, ry: 0, sx: 0, sy: 0, hx: 50, hy: 40, mx: 0, my: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const root = el;

    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;

    const MAX_DEG = 8;
    const MAX_SHADOW = 30;

    function apply() {
      raf.current = null;
      const host = root;
      if (!host) return;
      // smooth lerp
      const c = current.current;
      const t = target.current;
      const L = 0.14;
      c.rx += (t.rx - c.rx) * L;
      c.ry += (t.ry - c.ry) * L;
      c.sx += (t.sx - c.sx) * L;
      c.sy += (t.sy - c.sy) * L;
      c.hx += (t.hx - c.hx) * 0.12;
      c.hy += (t.hy - c.hy) * 0.12;
      c.mx += (t.mx - c.mx) * 0.12;
      c.my += (t.my - c.my) * 0.12;

      host.style.setProperty("--rx", `${c.rx.toFixed(3)}deg`);
      host.style.setProperty("--ry", `${c.ry.toFixed(3)}deg`);
      host.style.setProperty("--sx", `${c.sx.toFixed(2)}px`);
      host.style.setProperty("--sy", `${c.sy.toFixed(2)}px`);
      host.style.setProperty("--hx", `${c.hx.toFixed(2)}%`);
      host.style.setProperty("--hy", `${c.hy.toFixed(2)}%`);
      host.style.setProperty("--mx", `${c.mx.toFixed(4)}`);
      host.style.setProperty("--my", `${c.my.toFixed(4)}`);

      const err =
        Math.abs(t.rx - c.rx) +
        Math.abs(t.ry - c.ry) +
        Math.abs(t.sx - c.sx) +
        Math.abs(t.sy - c.sy) +
        Math.abs(t.hx - c.hx) +
        Math.abs(t.hy - c.hy) +
        Math.abs(t.mx - c.mx) +
        Math.abs(t.my - c.my);

      if (err > 0.02) {
        raf.current = requestAnimationFrame(apply);
      }
    }

    function schedule() {
      if (raf.current != null) return;
      raf.current = requestAnimationFrame(apply);
    }

    function onMove(e: MouseEvent) {
      const rect = root.getBoundingClientRect();
      const nx = clamp((e.clientX - rect.left) / rect.width, 0, 1); // 0..1
      const ny = clamp((e.clientY - rect.top) / rect.height, 0, 1);
      const dx = nx - 0.5; // -0.5..0.5
      const dy = ny - 0.5;

      // Left-top => tilt to right-bottom:
      // rotateY based on -dx, rotateX based on dy
      target.current.ry = (-dx * 2) * MAX_DEG;
      target.current.rx = (dy * 2) * MAX_DEG;

      // Shadow offset: left-top => shadow right-bottom
      target.current.sx = (dx * -2) * MAX_SHADOW;
      target.current.sy = (dy * -2) * MAX_SHADOW;

      // Highlight center follows cursor (percent)
      target.current.hx = nx * 100;
      target.current.hy = ny * 100;

      // Parallax vars (normalized)
      target.current.mx = dx * 2;
      target.current.my = dy * 2;

      schedule();
    }

    function onLeave() {
      target.current = { ...target.current, rx: 0, ry: 0, sx: 0, sy: 0, hx: 50, hy: 40, mx: 0, my: 0 };
      schedule();
    }

    root.addEventListener("mousemove", onMove, { passive: true });
    root.addEventListener("mouseleave", onLeave, { passive: true });

    // Seed initial values
    onLeave();

    // Initialize CSS variables via DOM API (avoids typed style casts)
    root.style.setProperty("--rx", "0deg");
    root.style.setProperty("--ry", "0deg");
    root.style.setProperty("--sx", "0px");
    root.style.setProperty("--sy", "0px");
    root.style.setProperty("--hx", "50%");
    root.style.setProperty("--hy", "40%");
    root.style.setProperty("--mx", "0");
    root.style.setProperty("--my", "0");

    return () => {
      root.removeEventListener("mousemove", onMove);
      root.removeEventListener("mouseleave", onLeave);
      if (raf.current != null) cancelAnimationFrame(raf.current);
      raf.current = null;
    };
  }, []);

  return (
    <div
      ref={ref}
      className={cn(
        "relative w-full bg-transparent",
        className,
      )}
      style={
        {
          "--rx": "0deg",
          "--ry": "0deg",
          "--sx": "0px",
          "--sy": "0px",
          "--hx": "50%",
          "--hy": "40%",
          "--mx": "0",
          "--my": "0",
        } as CSSProperties
      }
    >
      {/* Content layer (3D tilt + shadow offset) */}
      <div
        className="relative h-full min-h-0"
        style={{
          perspective: "1000px",
        }}
      >
        <div
          className="relative isolate flex min-h-full flex-col py-16 sm:py-20"
          style={{
            transformStyle: "preserve-3d",
            transform: "rotateX(var(--rx)) rotateY(var(--ry))",
            transition: "transform 220ms ease",
            willChange: "transform",
            boxShadow: "none",
          }}
        >
          {/* Keep lighting + parallax inside the same rotated layer to avoid “sliding sticker” seams */}
          <div
            className="pointer-events-none absolute -inset-24 opacity-100"
            style={{
              transform: "translateZ(-10px)",
              background:
                "radial-gradient(520px 320px at var(--hx) var(--hy), rgba(180,122,75,0.10), transparent 62%), radial-gradient(760px 520px at 70% 30%, rgba(180,122,75,0.10), transparent 58%), radial-gradient(640px 460px at 20% 80%, rgba(142,95,61,0.10), transparent 58%)",
            }}
          />

          <div
            className="pointer-events-none absolute -inset-24 mix-blend-multiply opacity-35 dark:opacity-20"
            style={{
              transform: "translateZ(-6px)",
              background:
                "radial-gradient(520px 320px at var(--hx) var(--hy), rgba(255,255,255,0.55), transparent 62%)",
            }}
          />

          <div
            className="pointer-events-none absolute -left-16 top-6 h-52 w-52 rounded-full bg-accent/10 blur-2xl"
            style={{
              transform:
                "translate3d(calc(var(--mx) * -10px), calc(var(--my) * -12px), -18px)",
            }}
          />
          <div
            className="pointer-events-none absolute -right-16 bottom-2 h-60 w-60 rounded-full bg-accent/10 blur-3xl"
            style={{
              transform:
                "translate3d(calc(var(--mx) * 14px), calc(var(--my) * 10px), -18px)",
            }}
          />

          {/* Inner edge highlight */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              boxShadow:
                "inset 0 1px 0 rgba(255,255,255,0.28), inset 0 0 0 1px rgba(30,26,22,0.03)",
            }}
          />


          <div
            className="relative z-10 flex min-h-0 flex-1 flex-col"
            style={{ transform: "translateZ(0)" }}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

