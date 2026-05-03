"use client";

import { useCallback, useEffect, useRef } from "react";
import { cn } from "@/lib/cn";

type Pt = { x: number; y: number };

const H = 120;

/** Deterministic 0–1 from index (stable grid jitter). */
function seeded01(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 3.14159) * 43758.5453;
  return x - Math.floor(x);
}

function readCssVar(name: string, fallback: string) {
  if (typeof window === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

function withAlpha(color: string, a: number) {
  const hex = color.trim();
  if (hex.startsWith("#") && (hex.length === 7 || hex.length === 9)) {
    const r = Number.parseInt(hex.slice(1, 3), 16);
    const g = Number.parseInt(hex.slice(3, 5), 16);
    const b = Number.parseInt(hex.slice(5, 7), 16);
    if ([r, g, b].some((n) => Number.isNaN(n))) return `rgba(180, 122, 75, ${a})`;
    return `rgba(${r}, ${g}, ${b}, ${a})`;
  }
  return `rgba(180, 122, 75, ${a})`;
}

/**
 * One cardiac cycle in [0,1): P → PR → QRS (Q down, R up, S down) → ST → T → baseline.
 * Amplitudes in pixels; R is tallest; timing loosely based on normal adult ECG proportions.
 */
function ecgDisplacementFromBaseline(phase: number): number {
  const p = ((phase % 1) + 1) % 1;
  let amp = 0;

  if (p < 0.11) {
    amp = 0;
  } else if (p < 0.19) {
    const u = (p - 0.11) / 0.08;
    amp = 4.2 * Math.sin(u * Math.PI);
  } else if (p < 0.225) {
    amp = 0;
  } else if (p < 0.238) {
    const u = (p - 0.225) / 0.013;
    amp = -2.8 * u;
  } else if (p < 0.255) {
    const u = (p - 0.238) / 0.017;
    amp = -2.8 + 36 * Math.sin((u * Math.PI) / 2);
  } else if (p < 0.275) {
    const u = (p - 0.255) / 0.02;
    amp = 33.2 - 14 * u * u;
  } else if (p < 0.30) {
    const u = (p - 0.275) / 0.025;
    amp = 19.2 - 19.2 * u;
  } else if (p < 0.44) {
    amp = 0;
  } else if (p < 0.70) {
    const u = (p - 0.44) / 0.26;
    amp = 11 * Math.sin(u * Math.PI);
  } else {
    amp = 0;
  }

  return amp;
}

function buildWavePoints(w: number): Pt[] {
  const steps = Math.max(96, Math.floor(w / 3));
  const baseline = H * 0.68;
  const beatsAcross = Math.max(2.2, w / 200);
  const pts: Pt[] = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = t * w;
    const phase = t * beatsAcross;
    const micro = Math.sin(t * Math.PI * 24) * 0.35;
    const amp = ecgDisplacementFromBaseline(phase) + micro;
    const y = baseline - amp;
    pts.push({ x, y });
  }
  return pts;
}

function polyCumLen(pts: Pt[]): number[] {
  const cum: number[] = [0];
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const dx = pts[i].x - pts[i - 1].x;
    const dy = pts[i].y - pts[i - 1].y;
    acc += Math.hypot(dx, dy);
    cum.push(acc);
  }
  return cum;
}

function pointAtLength(pts: Pt[], cum: number[], dist: number): Pt {
  if (dist <= 0) return { ...pts[0] };
  const max = cum[cum.length - 1] ?? 0;
  if (dist >= max) return { ...pts[pts.length - 1] };
  let i = 1;
  while (i < cum.length && cum[i] < dist) i++;
  const a = pts[i - 1];
  const b = pts[i];
  const la = cum[i - 1];
  const lb = cum[i];
  const t = (dist - la) / Math.max(1e-6, lb - la);
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

function drawSketchGrid(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const step = 24;
  const margin = 0.5;

  const lineOpacityAt = (along: number, span: number) => {
    const c = span / 2;
    const d = Math.abs(along - c) / c;
    const centerBoost = 1 - d * d;
    return 0.018 + centerBoost * 0.028;
  };

  const lineWidthAt = (along: number, span: number) => {
    const c = span / 2;
    const d = Math.abs(along - c) / c;
    const centerBoost = 1 - d * d;
    return 0.35 + centerBoost * 0.95;
  };

  ctx.save();
  ctx.lineCap = "round";

  for (let x = 0; x <= w; x += step) {
    if (x <= margin || x >= w - margin) continue;
    const extT = 4 + seeded01(Math.floor(x), 1) * 10;
    const extB = 4 + seeded01(Math.floor(x), 2) * 10;
    const trimT = seeded01(Math.floor(x), 3) * 6;
    const trimB = seeded01(Math.floor(x), 4) * 6;
    const y0 = -extT + trimT * 0.3;
    const y1 = h + extB - trimB * 0.3;
    const op = lineOpacityAt(x, w);
    ctx.strokeStyle = `rgba(30,26,22,${op})`;
    ctx.lineWidth = lineWidthAt(x, w);
    ctx.beginPath();
    ctx.moveTo(x + 0.5, y0);
    ctx.lineTo(x + 0.5, y1);
    ctx.stroke();
  }

  for (let y = 0; y <= h; y += step) {
    if (y <= margin || y >= h - margin) continue;
    const extL = 3 + seeded01(Math.floor(y), 5) * 12;
    const extR = 3 + seeded01(Math.floor(y), 6) * 12;
    const trimL = seeded01(Math.floor(y), 7) * 8;
    const trimR = seeded01(Math.floor(y), 8) * 8;
    const x0 = -extL + trimL * 0.25;
    const x1 = w + extR - trimR * 0.25;
    const op = lineOpacityAt(y, h);
    ctx.strokeStyle = `rgba(30,26,22,${op})`;
    ctx.lineWidth = lineWidthAt(y, h);
    ctx.beginPath();
    ctx.moveTo(x0, y + 0.5);
    ctx.lineTo(x1, y + 0.5);
    ctx.stroke();
  }

  for (let x = step / 2; x <= w; x += step) {
    if (x <= margin || x >= w - margin) continue;
    const extT = 2 + seeded01(Math.floor(x) + 400, 1) * 6;
    const extB = 2 + seeded01(Math.floor(x) + 400, 2) * 6;
    const y0 = -extT;
    const y1 = h + extB;
    const op = lineOpacityAt(x, w) * 0.55;
    ctx.strokeStyle = `rgba(30,26,22,${op})`;
    ctx.lineWidth = lineWidthAt(x, w) * 0.55;
    ctx.beginPath();
    ctx.moveTo(x + 0.5, y0);
    ctx.lineTo(x + 0.5, y1);
    ctx.stroke();
  }

  for (let y = step / 2; y <= h; y += step) {
    if (y <= margin || y >= h - margin) continue;
    const extL = 2 + seeded01(Math.floor(y) + 400, 5) * 8;
    const extR = 2 + seeded01(Math.floor(y) + 400, 6) * 8;
    const x0 = -extL;
    const x1 = w + extR;
    const op = lineOpacityAt(y, h) * 0.55;
    ctx.strokeStyle = `rgba(30,26,22,${op})`;
    ctx.lineWidth = lineWidthAt(y, h) * 0.55;
    ctx.beginPath();
    ctx.moveTo(x0, y + 0.5);
    ctx.lineTo(x1, y + 0.5);
    ctx.stroke();
  }

  ctx.restore();
}

function drawSubPath(
  ctx: CanvasRenderingContext2D,
  pts: Pt[],
  cum: number[],
  maxLen: number,
) {
  if (pts.length < 2) return;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const seg = cum[i] - cum[i - 1];
    const next = acc + seg;
    if (next <= maxLen) {
      ctx.lineTo(pts[i].x, pts[i].y);
      acc = next;
      continue;
    }
    const remain = maxLen - acc;
    const t = remain / seg;
    const a = pts[i - 1];
    const b = pts[i];
    ctx.lineTo(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
    break;
  }
}

function paintEcgCore(
  ctx: CanvasRenderingContext2D,
  w: number,
  pts: Pt[],
  cum: number[],
  strokeLen: number,
  accent: string,
  opts: {
    glowBlur: number;
    endRadius: number;
    endPulse?: number;
    showEndDot: boolean;
  },
) {
  const total = cum[cum.length - 1] ?? 1;
  const len = Math.max(0, Math.min(strokeLen, total));

  ctx.clearRect(0, 0, w, H);
  drawSketchGrid(ctx, w, H);

  if (len < 0.5) return;

  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, withAlpha(accent, 0.18));
  grad.addColorStop(1, withAlpha(accent, 0));
  ctx.save();
  ctx.beginPath();
  drawSubPath(ctx, pts, cum, len);
  const endPt = pointAtLength(pts, cum, len);
  ctx.lineTo(endPt.x, H);
  ctx.lineTo(pts[0].x, H);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.shadowColor = accent;
  ctx.shadowBlur = opts.glowBlur;
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.beginPath();
  drawSubPath(ctx, pts, cum, len);
  ctx.stroke();
  ctx.restore();

  if (!opts.showEndDot) return;

  const end = pointAtLength(pts, cum, len);
  const r = opts.endRadius * (opts.endPulse ?? 1);
  ctx.save();
  ctx.fillStyle = accent;
  ctx.shadowColor = accent;
  ctx.shadowBlur = 8 * (opts.endPulse ?? 1);
  ctx.beginPath();
  ctx.arc(end.x, end.y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.55)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

type Trail = { x: number; y: number; life: number };

export function LandingHeroEcg({
  revealProgress,
  inView,
  reducedMotion,
  className,
}: {
  revealProgress: number;
  inView: boolean;
  reducedMotion: boolean;
  className?: string;
}) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const ptsRef = useRef<Pt[]>([]);
  const cumRef = useRef<number[]>([]);
  const cssWRef = useRef(320);

  const trailRef = useRef<Trail[]>([]);
  const lastPulseRef = useRef<Pt | null>(null);
  const revealRef = useRef(revealProgress);

  const resize = useCallback(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const cssW = Math.max(280, wrap.getBoundingClientRect().width);
    cssWRef.current = cssW;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${H}px`;
    canvas.width = Math.floor(cssW * dpr);
    canvas.height = Math.floor(H * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ptsRef.current = buildWavePoints(cssW);
    cumRef.current = polyCumLen(ptsRef.current);
    trailRef.current = [];
    lastPulseRef.current = null;
  }, []);

  useEffect(() => {
    resize();
    const ro = new ResizeObserver(() => resize());
    if (wrapRef.current) ro.observe(wrapRef.current);
    window.addEventListener("resize", resize);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [resize]);

  useEffect(() => {
    revealRef.current = revealProgress;
  }, [revealProgress]);

  useEffect(() => {
    if (!reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    const w = cssWRef.current;
    const accent = readCssVar("--accent", "#b47a4b");
    const pts = buildWavePoints(w);
    const cum = polyCumLen(pts);
    const total = cum[cum.length - 1] ?? 1;
    const strokeLen = total * Math.max(0, Math.min(1, revealProgress));
    paintEcgCore(ctx, w, pts, cum, strokeLen, accent, {
      glowBlur: 6,
      endRadius: 4.2,
      showEndDot: strokeLen > 2,
    });
  }, [reducedMotion, revealProgress, resize]);

  useEffect(() => {
    if (reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const fine = window.matchMedia("(pointer: fine)").matches;
    const maxTrail = fine ? 22 : 8;

    const tick = (now: number) => {
      const w = cssWRef.current;
      const pts = ptsRef.current;
      const cum = cumRef.current;
      if (!pts.length || !cum.length) {
        resize();
      }
      const pts2 = ptsRef.current;
      const cum2 = cumRef.current;
      const total = cum2[cum2.length - 1] ?? 1;
      const reveal01 = revealRef.current;
      const typeCap = total * Math.max(0, Math.min(1, reveal01));
      const accent = readCssVar("--accent", "#b47a4b");
      const endPulse = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(now / 160));

      const speed = total / 3.2;
      const pulseHead = inView ? ((now / 1000) * speed) % total : 0;
      const strokeLen = Math.min(pulseHead, typeCap);
      const p = pointAtLength(pts2, cum2, strokeLen);

      paintEcgCore(ctx, w, pts2, cum2, strokeLen, accent, {
        glowBlur: 4,
        endRadius: 4.2,
        endPulse,
        showEndDot: strokeLen > 2,
      });

      if (inView && total > 1 && strokeLen > 1) {
        const last = lastPulseRef.current;
        if (!last || Math.hypot(p.x - last.x, p.y - last.y) > 3) {
          trailRef.current.push({ x: p.x, y: p.y, life: 1 });
          lastPulseRef.current = p;
        }
        trailRef.current = trailRef.current
          .map((t) => ({ ...t, life: t.life - 0.035 }))
          .filter((t) => t.life > 0)
          .slice(-maxTrail);

        for (const t of trailRef.current) {
          const r = 3 + 5 * t.life;
          ctx.save();
          ctx.globalAlpha = 0.18 * t.life;
          ctx.fillStyle = "rgba(255,255,255,0.9)";
          ctx.beginPath();
          ctx.arc(t.x, t.y, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 0.35 * t.life;
          ctx.fillStyle = accent;
          ctx.beginPath();
          ctx.arc(t.x, t.y, 2.2 * t.life, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        ctx.save();
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 18);
        g.addColorStop(0, "rgba(255,255,255,0.55)");
        g.addColorStop(0.35, withAlpha(accent, 0.35));
        g.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, [inView, reducedMotion, resize]);

  return (
    <div ref={wrapRef} className={cn("relative mt-5 w-full", className)}>
      <canvas ref={canvasRef} className="block w-full" aria-hidden />
    </div>
  );
}
