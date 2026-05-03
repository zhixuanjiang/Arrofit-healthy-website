"use client";

import { useInView, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n/messages";
import { cn } from "@/lib/cn";
import { LandingHeroEcg } from "@/components/landing-hero-ecg";

export function splitHeroTitle(raw: string): { lead: string; focus: string | null } {
  const separators = [",", "，", " — ", " – ", " - ", "：", ":"];
  for (const sep of separators) {
    const idx = raw.indexOf(sep);
    if (idx > -1) {
      const lead = raw.slice(0, idx).trim();
      const focus = raw.slice(idx + sep.length).trim();
      if (lead && focus) return { lead, focus };
    }
  }
  return { lead: raw, focus: null };
}

function tokenize(line: string, locale: Locale): string[] {
  if (!line) return [];
  if (locale === "zh") return Array.from(line);
  return line.split(/\s+/).filter(Boolean);
}

type Token = { text: string; focus: boolean; idx: number };

export function LandingHeroTitle({
  lead,
  focus,
  locale,
}: {
  lead: string;
  focus: string | null;
  locale: Locale;
}) {
  const reduce = useReducedMotion();

  const lines = useMemo(() => {
    const out: Token[][] = [];
    let idx = 0;
    const pushLine = (text: string, isFocus: boolean) => {
      const parts = tokenize(text, locale);
      out.push(parts.map((t) => ({ text: t, focus: isFocus, idx: idx++ })));
    };
    pushLine(lead, false);
    if (focus) pushLine(focus, true);
    return out;
  }, [lead, focus, locale]);

  const total = useMemo(() => lines.reduce((n, row) => n + row.length, 0), [lines]);

  const wrapRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(wrapRef, { amount: 0.35, once: false });

  const [typed, setTyped] = useState(0);
  const wordRefs = useRef<Array<HTMLSpanElement | null>>([]);

  const [sweepIdx, setSweepIdx] = useState<number | null>(null);
  const sweepLoop = useRef<number | null>(null);

  const shown = reduce ? total : typed;
  const progress = total > 0 ? shown / total : 1;

  useEffect(() => {
    wordRefs.current = Array.from({ length: total }, () => null);
  }, [total]);

  useEffect(() => {
    if (reduce) return;
    if (!inView) return;
    if (!total) return;

    let id: number | null = null;
    const kick = window.requestAnimationFrame(() => {
      setTyped(0);
      let i = 0;
      id = window.setInterval(() => {
        i += 1;
        setTyped((v) => Math.min(v + 1, total));
        if (i >= total && id) window.clearInterval(id);
      }, locale === "zh" ? 42 : 52);
    });

    return () => {
      window.cancelAnimationFrame(kick);
      if (id) window.clearInterval(id);
    };
  }, [inView, total, reduce, locale]);

  const typingDone = shown >= total && total > 0;

  useEffect(() => {
    if (reduce) return;
    if (!typingDone) return;
    if (!inView) return;

    const runSweep = () => {
      for (let i = 0; i < total; i++) {
        window.setTimeout(() => setSweepIdx(i), i * 70);
      }
      window.setTimeout(() => setSweepIdx(null), total * 70 + 260);
    };

    runSweep();
    sweepLoop.current = window.setInterval(runSweep, 5200);
    return () => {
      if (sweepLoop.current) window.clearInterval(sweepLoop.current);
      sweepLoop.current = null;
    };
  }, [reduce, typingDone, inView, total]);

  const handFont = "var(--font-hero-hand), cursive, ui-sans-serif, system-ui";

  return (
    <div
      ref={wrapRef}
      className="relative mt-5 select-none isolate"
      style={{ fontFamily: handFont, contain: "paint" }}
    >
      <h1 className="relative z-[1] min-w-0 text-balance break-words tracking-tight leading-snug">
        {lines.map((tokens, li) => (
          <span key={li} className={cn("block", li > 0 && "mt-2")}>
            {tokens.map((tok) => {
              const visible = tok.idx < shown;
              const isSweep = !reduce && sweepIdx === tok.idx;

              return (
                <span
                  key={`${li}-${tok.idx}-${tok.text}`}
                  ref={(node) => {
                    wordRefs.current[tok.idx] = node;
                  }}
                  className={cn(
                    "inline-block align-baseline transition-[color,transform,filter,opacity] duration-150",
                    locale === "en" ? "mr-[0.22em]" : "",
                    tok.focus
                      ? "text-5xl font-semibold text-accent sm:text-6xl"
                      : "text-4xl font-semibold text-foreground sm:text-5xl",
                    !visible && "translate-y-1 opacity-0",
                    visible && "translate-y-0 opacity-100",
                    isSweep &&
                      (tok.focus
                        ? "scale-[1.02] brightness-[1.18] drop-shadow-[0_0_26px_rgba(255,255,255,0.55)]"
                        : "text-white/95 drop-shadow-[0_0_22px_rgba(255,255,255,0.45)] dark:text-foreground"),
                  )}
                >
                  {tok.text}
                </span>
              );
            })}
          </span>
        ))}
      </h1>

      <LandingHeroEcg
        className="relative z-[1]"
        revealProgress={progress}
        inView={inView}
        reducedMotion={Boolean(reduce)}
      />
    </div>
  );
}
