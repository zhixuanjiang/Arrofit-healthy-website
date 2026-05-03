"use client";

/**
 * Cursor trail aligned with shopping-website pattern (script.js):
 * - mousemove stores target position
 * - requestAnimationFrame + lerp: trail += (mouse - trail) * factor
 * - single glowing dot + slower outer "ghost" for depth
 * System cursor stays visible (decorative trail only).
 */

import { motion, useMotionValue } from "framer-motion";
import { useEffect, useRef } from "react";

const LERP_MAIN = 0.12; // close to reference 0.1
const LERP_TAIL = 0.05;
const IDLE_STOP_MS = 240;
const SETTLE_EPS = 0.08;
const SETTLE_FRAMES = 10;

// Sizes: "radius" here means the solid (deep) part only, excluding the halo/glow.
const SMALL_DIAMETER = 6;

export function CursorFollower() {
  const finePointer =
    typeof window !== "undefined" &&
    window.matchMedia("(pointer: fine)").matches;

  const mouse = useRef({ x: -100, y: -100 });
  const rafId = useRef<number | null>(null);
  const lastMoveAt = useRef(0);
  const running = useRef(false);
  const seeded = useRef(false);
  const prevT = useRef({ x: -100, y: -100 });
  const dir = useRef({ x: 0, y: 1 }); // fallback direction when velocity is near zero
  const settleFrames = useRef(0);

  const tx = useMotionValue(-100);
  const ty = useMotionValue(-100);
  const gx = useMotionValue(-100);
  const gy = useMotionValue(-100);

  useEffect(() => {
    if (!finePointer) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduceMotion) return;

    function tick(now: number) {
      const m = mouse.current;
      tx.set(tx.get() + (m.x - tx.get()) * LERP_MAIN);
      ty.set(ty.get() + (m.y - ty.get()) * LERP_MAIN);

      // Small dot trails the main dot (higher latency).
      const txv = tx.get();
      const tyv = ty.get();
      const vx = txv - prevT.current.x;
      const vy = tyv - prevT.current.y;
      prevT.current = { x: txv, y: tyv };

      const vLen = Math.hypot(vx, vy);
      if (vLen > 0.001) {
        dir.current = { x: -vx / vLen, y: -vy / vLen };
      }

      const desiredX = txv;
      const desiredY = tyv;
      gx.set(gx.get() + (desiredX - gx.get()) * LERP_TAIL);
      gy.set(gy.get() + (desiredY - gy.get()) * LERP_TAIL);

      // Power-save: stop only when mouse is idle AND all points are settled at their final targets.
      const idle = now - lastMoveAt.current > IDLE_STOP_MS;
      if (idle) {
        const dMain = Math.hypot(m.x - tx.get(), m.y - ty.get());
        const dTail = Math.hypot(desiredX - gx.get(), desiredY - gy.get());
        const settled = dMain < SETTLE_EPS && dTail < SETTLE_EPS;
        settleFrames.current = settled ? settleFrames.current + 1 : 0;
        if (settleFrames.current >= SETTLE_FRAMES) {
          running.current = false;
          rafId.current = null;
          settleFrames.current = 0;
          return;
        }
      } else {
        settleFrames.current = 0;
      }

      rafId.current = requestAnimationFrame(tick);
    }

    function startLoop() {
      if (running.current) return;
      running.current = true;
      rafId.current = requestAnimationFrame(tick);
    }

    const onMove = (e: MouseEvent) => {
      mouse.current = { x: e.clientX, y: e.clientY };
      lastMoveAt.current = performance.now();

      // Seed positions on first move so the small dot starts centered in the big dot.
      if (!seeded.current) {
        seeded.current = true;
        tx.set(e.clientX);
        ty.set(e.clientY);
        gx.set(e.clientX);
        gy.set(e.clientY);
        prevT.current = { x: e.clientX, y: e.clientY };
      }

      startLoop();
    };

    window.addEventListener("mousemove", onMove, { passive: true });

    return () => {
      window.removeEventListener("mousemove", onMove);
      if (rafId.current) cancelAnimationFrame(rafId.current);
      rafId.current = null;
      running.current = false;
    };
  }, [finePointer, gx, gy, tx, ty]);

  if (!finePointer) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-20" aria-hidden>
      {/* Small tail dot — higher latency, smaller radius */}
      <motion.div className="absolute left-0 top-0" style={{ x: gx, y: gy }}>
        <div
          className="-translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            width: SMALL_DIAMETER,
            height: SMALL_DIAMETER,
            background: "rgba(180, 122, 75, 0.65)",
            opacity: 0.6,
          }}
        />
      </motion.div>

      {/* Main dot — same role as .mouse-trail (accent + glow) */}
      <motion.div className="absolute left-0 top-0" style={{ x: tx, y: ty }}>
        <div
          className="-translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            width: 10,
            height: 10,
            background: "var(--accent)",
            opacity: 0.72,
          }}
        />
      </motion.div>
    </div>
  );
}
