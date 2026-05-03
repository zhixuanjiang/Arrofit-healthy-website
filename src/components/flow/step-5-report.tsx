"use client";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Variants,
} from "framer-motion";
import type { MouseEvent as ReactMouseEvent } from "react";
import { useId, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { MessageKey } from "@/lib/i18n/messages";
import { useT } from "@/lib/i18n/use-t";
import {
  bmiFromKgCm,
  bmiLabel,
  estimateGoalDate,
  formatDateShort,
  weeklyRateKg,
} from "@/lib/health";
import { formatHeight, formatWeight, kgToLb, roundHalf } from "@/lib/units";
import type { Frequency, Units } from "@/store/app-store";
import { useAppStore } from "@/store/app-store";

/** Step 3 `Frequency` is 0–3 (tiers), not literal sessions/week — use copy, not the raw number. */
function trendInlineFreqKey(f: Frequency): MessageKey {
  switch (f) {
    case 0:
      return "step5.trendInlineFreq.0";
    case 1:
      return "step5.trendInlineFreq.1";
    case 2:
      return "step5.trendInlineFreq.2";
    default:
      return "step5.trendInlineFreq.3";
  }
}

function easeInOutCubic(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/**
 * 12 weekly samples: smooth monotonic curve (gain ↑ / lose ↓).
 * Linked mode caps preview progress to what ~11 weeks at `weeklyRate` can cover—without a flat tail from hitting the cap early.
 */
function buildTrendPoints(
  startKg: number,
  targetKg: number,
  weeklyRate: number | undefined,
): number[] {
  const diff = Math.abs(targetKg - startKg);
  if (diff < 1e-9) return Array.from({ length: 12 }, () => startKg);
  const dir = targetKg >= startKg ? 1 : -1;
  let reach = 1;
  if (weeklyRate != null && weeklyRate > 0) {
    const maxDeltaPreview = weeklyRate * 11;
    reach = Math.min(1, maxDeltaPreview / diff);
  }
  const deltaEnd = diff * reach;
  return Array.from({ length: 12 }, (_, i) => {
    const u = i / 11;
    return startKg + dir * deltaEnd * easeInOutCubic(u);
  });
}

/** Trend 图与文案统一为 12 周预览窗口（与 `estimateGoalDate` / Plan 周数解耦）。 */
const REPORT_TREND_WEEKS = 12;
const REPORT_CHART_W = 320;
const REPORT_CHART_PAD_X = 12;

const reportEase = [0.22, 1, 0.36, 1] as const;

const reportContainer: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.07, delayChildren: 0.05 },
  },
};

const reportItem: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.48, ease: reportEase },
  },
};

function ReportBackdrop({ reduce }: { reduce: boolean }) {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
      aria-hidden
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_88%_58%_at_50%_-18%,rgba(180,122,75,0.16),transparent_55%)]" />
      <motion.div
        className="absolute -right-[22%] top-[0%] h-[min(260px,72%)] w-[min(260px,72%)] rounded-full bg-accent/[0.07] blur-3xl"
        animate={reduce ? undefined : { x: [0, -14, 0], y: [0, 12, 0] }}
        transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -left-[18%] bottom-[0%] h-[min(220px,65%)] w-[min(220px,65%)] rounded-full bg-accent-2/[0.08] blur-3xl"
        animate={reduce ? undefined : { x: [0, 12, 0], y: [0, -10, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
      />
      {!reduce && (
        <motion.div
          className="absolute right-[6%] top-[14%] hidden h-[72px] w-[72px] rounded-full border border-accent/14 sm:block"
          animate={{ rotate: [0, 360], opacity: [0.35, 0.65, 0.35] }}
          transition={{
            rotate: { duration: 48, repeat: Infinity, ease: "linear" },
            opacity: { duration: 5.5, repeat: Infinity, ease: "easeInOut" },
          }}
        />
      )}
    </div>
  );
}

export function Step5Report() {
  const t = useT();
  const locale = useAppStore((s) => s.locale);
  const reduceMotion = useReducedMotion();

  const flow = useAppStore((s) => s.flow);
  const subscribeOpen = useAppStore((s) => s.subscribeOpen);
  const setSubscribeOpen = useAppStore((s) => s.setSubscribeOpen);
  const demoDone = useAppStore((s) => s.demoDone);
  const setDemoDone = useAppStore((s) => s.setDemoDone);
  const resetFlow = useAppStore((s) => s.resetFlow);

  const bmi = useMemo(() => {
    if (!flow.weightKg || !flow.heightCm) return undefined;
    return bmiFromKgCm(flow.weightKg, flow.heightCm);
  }, [flow.heightCm, flow.weightKg]);

  const goalDate = useMemo(() => {
    if (!flow.goal || flow.frequency === undefined) return undefined;
    if (!flow.weightKg || !flow.targetWeightKg) return undefined;
    return estimateGoalDate({
      goal: flow.goal,
      frequency: flow.frequency,
      currentKg: flow.weightKg,
      targetKg: flow.targetWeightKg,
    });
  }, [flow.frequency, flow.goal, flow.targetWeightKg, flow.weightKg]);

  /** Single source for rate / diff / weeks — Trend、预测行、Plan snapshot 共用，避免周数不一致。 */
  const plan = useMemo(() => {
    if (!flow.goal || flow.frequency === undefined) return undefined;
    if (!flow.weightKg || !flow.targetWeightKg) return undefined;
    const rate = weeklyRateKg(flow.goal, flow.frequency);
    const diff = Math.abs(flow.weightKg - flow.targetWeightKg);
    const denom = Math.max(1e-9, rate);
    const weeks = Math.max(1, Math.ceil(diff / denom));
    return { rate, diff, weeks };
  }, [flow.frequency, flow.goal, flow.targetWeightKg, flow.weightKg]);

  const chart = useMemo(() => {
    if (!flow.weightKg || !flow.targetWeightKg) return undefined;
    const a = flow.weightKg;
    const b = flow.targetWeightKg;
    let points: number[];
    let linked = false;
    let weeklyRate = 0;

    if (plan) {
      linked = true;
      weeklyRate = plan.rate;
      points = buildTrendPoints(a, b, weeklyRate);
    } else {
      points = buildTrendPoints(a, b, undefined);
    }

    const min = Math.min(...points) - 1.2;
    const max = Math.max(...points) + 1.2;
    return { points, min, max, linked, weeklyRate };
  }, [flow.targetWeightKg, flow.weightKg, plan]);

  const hoverLift = reduceMotion
    ? undefined
    : {
        y: -4,
        transition: { type: "spring" as const, stiffness: 380, damping: 26 },
      };

  return (
    <div className="relative overflow-x-clip overflow-y-visible rounded-2xl">
      <ReportBackdrop reduce={Boolean(reduceMotion)} />
      <motion.div
        className="relative z-10 space-y-6"
        variants={reportContainer}
        initial="hidden"
        animate="show"
      >
        <motion.div
          variants={reportItem}
          className="border-b border-border/50 pb-4"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-muted">
            {t("step5.reportSnapshotTitle")}
          </p>
          <p className="mt-1 max-w-[22rem] text-pretty text-xs leading-relaxed text-muted sm:text-sm">
            {t("step5.reportSnapshotBody")}
          </p>
        </motion.div>

        <motion.div
          variants={reportItem}
          className="grid grid-cols-3 items-stretch gap-2 sm:gap-3"
        >
          <motion.div whileHover={hoverLift} className="flex h-full min-h-0 min-w-0">
            <Metric
              label={locale === "zh" ? "身高" : "Height"}
              value={flow.heightCm ? formatHeight(flow.heightCm, flow.units) : "—"}
              sub={locale === "zh" ? "用于 BMI 与趋势估算" : "Used for BMI & trend"}
            />
          </motion.div>
          <motion.div whileHover={hoverLift} className="flex h-full min-h-0 min-w-0">
            <Metric
              label={locale === "zh" ? "当前体重" : "Current"}
              value={flow.weightKg ? formatWeight(flow.weightKg, flow.units) : "—"}
              sub={locale === "zh" ? "起点" : "Starting point"}
            />
          </motion.div>
          <motion.div whileHover={hoverLift} className="flex h-full min-h-0 min-w-0">
            <Metric
              label={locale === "zh" ? "目标体重" : "Target"}
              value={flow.targetWeightKg ? formatWeight(flow.targetWeightKg, flow.units) : "—"}
              sub={locale === "zh" ? "目标" : "Goal"}
            />
          </motion.div>
        </motion.div>

        <motion.div
          variants={reportItem}
          className="grid grid-cols-2 items-stretch gap-2 sm:gap-3"
        >
          <motion.div whileHover={hoverLift} className="flex min-h-0 min-w-0">
            <Card className="relative flex h-full min-h-0 w-full min-w-0 flex-col overflow-hidden border-border/80 bg-surface/90 p-4 shadow-[var(--shadow-sm)] backdrop-blur-[2px] sm:p-5">
              <div className="pointer-events-none absolute inset-y-4 left-0 w-px bg-gradient-to-b from-accent/45 via-accent/15 to-transparent" aria-hidden />
              <div className="relative flex h-full min-h-0 flex-col pl-3">
                <div className="text-xs font-semibold tracking-[0.22em] text-muted">
                  {t("step5.bmi")}
                </div>
                <div className="mt-2 flex min-h-[2.75rem] flex-1 items-end justify-between gap-2 sm:min-h-[3.25rem]">
                  <div className="min-w-0 text-2xl font-semibold tracking-tight text-foreground tabular-nums sm:text-3xl">
                    {bmi ? bmi.toFixed(1) : "—"}
                  </div>
                  <div className="shrink-0 text-xs font-semibold text-muted sm:text-sm">
                    {bmi ? bmiLabel(bmi, locale) : ""}
                  </div>
                </div>
                <div className="mt-auto min-h-[2.5rem] pt-2 text-[11px] leading-snug text-muted sm:text-xs">
                  {flow.goal && flow.frequency !== undefined && plan
                    ? flow.units === "metric"
                      ? locale === "zh"
                        ? `约 ${plan.rate.toFixed(2)} 公斤/周`
                        : `~${plan.rate.toFixed(2)} kg/week`
                      : locale === "zh"
                        ? `约 ${kgToLb(plan.rate).toFixed(2)} 磅/周`
                        : `~${kgToLb(plan.rate).toFixed(2)} lb/week`
                    : "\u00a0"}
                </div>
              </div>
            </Card>
          </motion.div>

          <motion.div whileHover={hoverLift} className="flex min-h-0 min-w-0">
            <Card className="relative flex h-full min-h-0 w-full min-w-0 flex-col overflow-hidden border-border/80 bg-surface/90 p-4 shadow-[var(--shadow-sm)] backdrop-blur-[2px] sm:p-5">
              <div className="pointer-events-none absolute inset-y-4 left-0 w-px bg-gradient-to-b from-accent-2/40 via-accent/12 to-transparent" aria-hidden />
              <div className="relative flex h-full min-h-0 flex-col pl-3">
                <div className="text-xs font-semibold tracking-[0.22em] text-muted">
                  {t("step5.prediction")}
                </div>
                <div className="mt-2 flex min-h-[2.75rem] flex-1 items-end sm:min-h-[3.25rem]">
                  <div className="min-w-0 break-words text-lg font-semibold leading-tight tracking-tight text-foreground sm:text-2xl">
                    {goalDate ? formatDateShort(goalDate, locale) : "—"}
                  </div>
                </div>
                <div className="mt-auto min-h-[2.5rem] pt-2 text-[11px] leading-snug text-muted sm:text-xs">
                  {plan
                    ? locale === "zh"
                      ? `12 周趋势 · ${formatWeight(roundHalf(plan.diff), flow.units)}`
                      : `12-wk trend · ${formatWeight(roundHalf(plan.diff), flow.units)}`
                    : "\u00a0"}
                </div>
              </div>
            </Card>
          </motion.div>
        </motion.div>

        <motion.div variants={reportItem} whileHover={hoverLift} className="min-w-0">
          <Card className="relative overflow-visible border-border/80 bg-surface/90 p-4 shadow-[var(--shadow-sm)] backdrop-blur-[2px] sm:p-5">
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/25 to-transparent"
              aria-hidden
            />
            <div className="mb-3 flex flex-row flex-wrap items-start justify-between gap-2">
          <div>
            <div className="text-sm font-semibold text-foreground">{t("step5.trendTitle")}</div>
            {chart?.linked && plan && flow.goal !== undefined && flow.frequency !== undefined ? (
              <div className="text-xs text-muted">
                {locale === "zh"
                  ? `按「${t(`step1.goal.${flow.goal}` as MessageKey)}」与${t(trendInlineFreqKey(flow.frequency))}估算 · ${REPORT_TREND_WEEKS} 周趋势预览`
                  : `Paced for ${t(`step1.goal.${flow.goal}` as MessageKey)} — ${t(trendInlineFreqKey(flow.frequency))} · ${REPORT_TREND_WEEKS}-wk trend preview`}
              </div>
            ) : (
              <div className="text-xs text-muted">
                {locale === "zh"
                  ? `${REPORT_TREND_WEEKS} 周预览（补充目标与频率后可按周节奏对齐）`
                  : `${REPORT_TREND_WEEKS}-week preview — add goal & frequency to align with your pace`}
              </div>
            )}
          </div>
          {plan && (
            <div className="text-xs font-semibold tracking-[0.18em] text-muted">
              {t("step5.trendBadge")}
            </div>
          )}
            </div>
            {chart ? (
          <TrendChart
            points={chart.points}
            min={chart.min}
            max={chart.max}
            targetKg={flow.targetWeightKg!}
            startKg={flow.weightKg!}
            units={flow.units}
            locale={locale}
            heightCm={flow.heightCm}
            linked={chart.linked}
            weeklyRateKg={chart.weeklyRate}
          />
            ) : (
              <div className="text-sm text-muted">—</div>
            )}
          </Card>
        </motion.div>

      {plan && (
        <motion.div variants={reportItem} whileHover={hoverLift}>
          <Card className="relative overflow-hidden border-border/80 bg-surface/90 p-4 shadow-[var(--shadow-sm)] backdrop-blur-[2px] sm:p-5">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/35 to-transparent" aria-hidden />
          <div className="text-xs font-semibold tracking-[0.22em] text-muted">
            {t("step5.planTitle")}
          </div>
          <div className="mt-3 grid grid-cols-3 items-stretch gap-2 sm:gap-3">
            <motion.div whileHover={hoverLift} className="flex h-full min-h-0 min-w-0">
              <Metric
                label={t("step5.planWeeklyPace")}
                value={formatWeight(roundHalf(plan.rate), flow.units)}
                sub={t("step5.planWeeklyPaceSub")}
              />
            </motion.div>
            <motion.div whileHover={hoverLift} className="flex h-full min-h-0 min-w-0">
              <Metric
                label={t("step5.planTotalChange")}
                value={formatWeight(roundHalf(plan.diff), flow.units)}
                sub={t("step5.planTotalChangeSub")}
              />
            </motion.div>
            <motion.div whileHover={hoverLift} className="flex h-full min-h-0 min-w-0">
              <Metric
                label={t("step5.planDuration")}
                value={`${REPORT_TREND_WEEKS}`}
                sub={t("step5.planDurationSub")}
              />
            </motion.div>
          </div>
          <div className="mt-4 rounded-2xl border border-border/70 bg-surface-2/35 p-4 text-sm leading-relaxed text-muted">
            {locale === "zh"
              ? "这是训练计划概览：会根据你的目标与运动频率估算一个可持续的节奏。"
              : "Training plan snapshot based on your goal and workout frequency."}
          </div>
        </Card>
        </motion.div>
      )}

      {!demoDone ? (
        <motion.div variants={reportItem}>
          <Button onClick={() => setSubscribeOpen(true)} className="w-full">
            {t("step5.cta")}
          </Button>
        </motion.div>
      ) : (
        <motion.div
          variants={reportItem}
          className="rounded-2xl border border-border/80 bg-surface-2/45 p-4 text-center shadow-[var(--shadow-sm)] backdrop-blur-[2px]"
        >
          <div className="text-sm font-semibold text-foreground">
            {t("subscribe.demoDone")}
          </div>
          <div className="mt-3 flex flex-row flex-wrap justify-center gap-2">
            <Button variant="secondary" onClick={() => resetFlow()}>
              {t("step5.restart")}
            </Button>
            <Button variant="ghost" onClick={() => setDemoDone(false)}>
              {t("step5.viewAgain")}
            </Button>
          </div>
        </motion.div>
      )}

      <SubscribeModal
        open={subscribeOpen}
        onClose={() => setSubscribeOpen(false)}
        onSubscribe={() => {
          setSubscribeOpen(false);
          setDemoDone(true);
        }}
      />
      </motion.div>
    </div>
  );
}

/** Smooth monotone-friendly curve through week anchors (Catmull–Rom → cubic Bézier). */
function catmullRomPathD(xs: number[], ys: number[]): string {
  const n = xs.length;
  if (n === 0) return "";
  if (n === 1) return `M ${xs[0].toFixed(2)} ${ys[0].toFixed(2)}`;
  let d = `M ${xs[0].toFixed(2)} ${ys[0].toFixed(2)}`;
  for (let i = 0; i < n - 1; i++) {
    const p0x = i > 0 ? xs[i - 1] : 2 * xs[0] - xs[1];
    const p0y = i > 0 ? ys[i - 1] : 2 * ys[0] - ys[1];
    const p1x = xs[i];
    const p1y = ys[i];
    const p2x = xs[i + 1];
    const p2y = ys[i + 1];
    const p3x = i + 2 < n ? xs[i + 2] : 2 * xs[i + 1] - xs[i];
    const p3y = i + 2 < n ? ys[i + 2] : 2 * ys[i + 1] - ys[i];
    const cp1x = p1x + (p2x - p0x) / 6;
    const cp1y = p1y + (p2y - p0y) / 6;
    const cp2x = p2x - (p3x - p1x) / 6;
    const cp2y = p2y - (p3y - p1y) / 6;
    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)} ${cp2x.toFixed(2)} ${cp2y.toFixed(2)} ${p2x.toFixed(2)} ${p2y.toFixed(2)}`;
  }
  return d;
}

function TrendChart({
  points,
  min,
  max,
  startKg,
  targetKg,
  units,
  locale,
  heightCm,
  linked,
  weeklyRateKg,
}: {
  points: number[];
  min: number;
  max: number;
  startKg: number;
  targetKg: number;
  units: Units;
  locale: "zh" | "en";
  heightCm?: number;
  linked: boolean;
  weeklyRateKg: number;
}) {
  const t = useT();
  const gid = useId().replace(/:/g, "");
  const reduceMotion = useReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<{
    week: number;
    xPct: number;
  } | null>(null);

  const w = REPORT_CHART_W;
  const plotFloor = 130;
  const tickBand = 14;
  const viewH = plotFloor + tickBand;
  const padX = REPORT_CHART_PAD_X;
  const padY = 14;
  const xs = points.map(
    (_, i) => padX + (i / (points.length - 1)) * (w - padX * 2),
  );
  const ys = points.map((v) => {
    const t = (v - min) / (max - min);
    return padY + (1 - t) * (plotFloor - padY * 2);
  });
  const lineD = catmullRomPathD(xs, ys);
  const areaD = `${lineD} L ${xs[xs.length - 1]} ${plotFloor} L ${xs[0]} ${plotFloor} Z`;

  const yFor = (v: number) => {
    const t = (v - min) / (max - min);
    return padY + (1 - t) * (plotFloor - padY * 2);
  };
  const yTarget = yFor(targetKg);
  const yStart = yFor(startKg);

  const pickWeek = (clientX: number) => {
    const el = wrapRef.current;
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const chartX = ((clientX - r.left) / r.width) * w;
    let best = 0;
    let bestD = Infinity;
    for (let i = 0; i < xs.length; i++) {
      const dist = Math.abs(chartX - xs[i]);
      if (dist < bestD) {
        bestD = dist;
        best = i;
      }
    }
    const ratio = (xs[best] / w) * 100;
    return { week: best, xPct: ratio };
  };

  const onMove = (e: ReactMouseEvent<SVGSVGElement>) => {
    const p = pickWeek(e.clientX);
    if (p) setHover(p);
  };

  const hoverWeek = hover?.week ?? null;
  const hoverKg = hoverWeek !== null ? points[hoverWeek] : null;
  const hoverBmi =
    hoverKg !== null && heightCm
      ? bmiFromKgCm(hoverKg, heightCm)
      : null;
  const hoverDisplayWeek =
    hoverWeek !== null ? hoverWeek + 1 : null;

  /** Right-side weeks: anchor card to the left of the point so it stays on-screen. */
  const tooltipAnchorPct =
    hover !== null ? Math.min(96, Math.max(4, hover.xPct)) : 50;
  const tooltipOuterTransform =
    hover !== null
      ? tooltipAnchorPct >= 58
        ? "translateX(calc(-100% - 10px))"
        : tooltipAnchorPct <= 42
          ? "translateX(10px)"
          : "translateX(-50%)"
      : "translateX(-50%)";

  /** 贴边展开时以图表容器宽度为上限，不再用 280px 把框压窄。 */
  const tooltipFlip =
    hover !== null && (tooltipAnchorPct >= 58 || tooltipAnchorPct <= 42);

  return (
    <div
      ref={wrapRef}
      className="relative min-w-0 overflow-visible rounded-2xl border border-border bg-surface"
      onMouseLeave={() => setHover(null)}
      onBlur={() => setHover(null)}
      onTouchEnd={() => setHover(null)}
    >
      <svg
        viewBox={`0 0 ${w} ${viewH}`}
        preserveAspectRatio="xMidYMid meet"
        className="block h-auto w-full max-w-full touch-none select-none [overflow:visible]"
        style={{ aspectRatio: `${w} / ${viewH}` }}
        onMouseMove={onMove}
        onTouchStart={(e) => {
          const touch = e.touches[0];
          if (touch) {
            const p = pickWeek(touch.clientX);
            if (p) setHover(p);
          }
        }}
        onTouchMove={(e) => {
          const touch = e.touches[0];
          if (touch) {
            const p = pickWeek(touch.clientX);
            if (p) setHover(p);
          }
        }}
        role="img"
        aria-label={
          locale === "zh"
            ? "体重趋势预览，可悬停查看每周估算"
            : "Weight trend preview; hover for weekly estimate"
        }
      >
        <defs>
          <linearGradient id={`g-${gid}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="rgb(180 122 75 / 0.28)" />
            <stop offset="100%" stopColor="rgb(180 122 75 / 0)" />
          </linearGradient>
          <linearGradient id={`grid-${gid}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="rgb(30 26 22 / 0.05)" />
            <stop offset="100%" stopColor="rgb(30 26 22 / 0.02)" />
          </linearGradient>
        </defs>

        {[0.25, 0.5, 0.75].map((p) => {
          const y = padY + p * (plotFloor - padY * 2);
          return (
            <line
              key={p}
              x1={padX}
              x2={w - padX}
              y1={y}
              y2={y}
              stroke={`url(#grid-${gid})`}
              strokeWidth="1"
            />
          );
        })}

        <motion.line
          x1={padX}
          x2={w - padX}
          y1={yTarget}
          y2={yTarget}
          stroke="rgb(180 122 75 / 0.35)"
          strokeDasharray="4 4"
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.35, delay: 0.15 }}
        />
        <motion.line
          x1={padX}
          x2={w - padX}
          y1={yStart}
          y2={yStart}
          stroke="rgb(30 26 22 / 0.18)"
          strokeDasharray="3 6"
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.35 }}
        />

        <motion.path
          d={areaD}
          fill={`url(#g-${gid})`}
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.55, delay: reduceMotion ? 0 : 0.45 }}
        />

        <motion.path
          d={lineD}
          fill="none"
          stroke="rgb(180 122 75)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduceMotion ? false : { pathLength: 0, opacity: 0.4 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{
            pathLength: { duration: 1.05, ease: [0.22, 1, 0.36, 1] },
            opacity: { duration: 0.35 },
          }}
        />

        {hoverWeek !== null && (
          <motion.line
            x1={xs[hoverWeek]}
            x2={xs[hoverWeek]}
            y1={padY}
            y2={plotFloor - padY}
            stroke="rgb(180 122 75 / 0.45)"
            strokeWidth="1"
            strokeDasharray="3 4"
            pointerEvents="none"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2 }}
          />
        )}

        {xs.map((x, i) => {
          const active = hoverWeek === i;
          return (
            <motion.circle
              key={i}
              cx={x}
              cy={ys[i]}
              fill="rgb(180 122 75)"
              stroke="rgb(30 26 22 / 0.12)"
              strokeWidth={active ? 1.2 : 0}
              initial={reduceMotion ? false : { scale: 0, opacity: 0 }}
              animate={{
                scale: active ? 1.35 : 1,
                opacity: 1,
                r: active ? 4 : 2.4,
              }}
              transition={{
                scale: { type: "spring", stiffness: 420, damping: 22 },
                opacity: { delay: reduceMotion ? 0 : 0.55 + i * 0.04 },
                r: { type: "spring", stiffness: 380, damping: 24 },
              }}
            />
          );
        })}

        {[0, 3, 7, 11].map((weekIdx) => {
          const anchor =
            weekIdx === 0 ? "start" : weekIdx === points.length - 1 ? "end" : "middle";
          return (
            <text
              key={weekIdx}
              x={xs[weekIdx]}
              y={plotFloor + tickBand * 0.62}
              textAnchor={anchor}
              fill="rgb(120 106 94 / 0.85)"
              style={{
                fontSize: weekIdx === 0 || weekIdx === points.length - 1 ? 9 : 10,
                fontWeight: 600,
                letterSpacing: "0.08em",
              }}
            >
              {locale === "zh" ? `${weekIdx + 1}周` : `W${weekIdx + 1}`}
            </text>
          );
        })}
      </svg>

      <AnimatePresence>
        {hoverWeek !== null && hoverKg !== null && hover && hoverDisplayWeek !== null && (
          <motion.div
            key="trend-hover"
            className={`pointer-events-none absolute bottom-[max(2.5rem,22%)] z-20 sm:bottom-10 ${
              tooltipFlip
                ? "w-max max-w-[calc(100%-10px)]"
                : "max-w-[min(calc(100vw-2.5rem),280px)]"
            }`}
            style={{
              left: `${tooltipAnchorPct}%`,
              transform: tooltipOuterTransform,
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="rounded-xl border border-border bg-surface-2/95 px-3 py-2 text-left shadow-[var(--shadow-sm)] backdrop-blur-sm">
              <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
                {locale === "zh"
                  ? `第 ${hoverDisplayWeek} 周`
                  : `Week ${hoverDisplayWeek}`}
              </div>
              <div className="mt-0.5 text-sm font-semibold tabular-nums text-foreground">
                {formatWeight(hoverKg, units)}
              </div>
              {hoverBmi !== null && (
                <div className="mt-0.5 text-xs tabular-nums text-muted">
                  BMI {hoverBmi.toFixed(1)}
                </div>
              )}
              {linked && (
                <div className="mt-1 text-[11px] leading-snug text-muted">
                  {locale === "zh"
                    ? `周节奏约 ${weeklyRateKg.toFixed(2)} 公斤/周 · 全程 ${REPORT_TREND_WEEKS} 周预览`
                    : `~${weeklyRateKg.toFixed(2)} kg/wk pace · ${REPORT_TREND_WEEKS} wk preview`}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="border-t border-border/60 px-1 py-2 sm:px-2">
        <div className="flex items-start justify-between gap-3 text-muted">
          <div className="min-w-0 flex-1">
            <div className="text-[9px] font-semibold uppercase tracking-[0.14em] text-muted/90">
              {t("step5.trendAxisCurrent")}
            </div>
            <div className="mt-0.5 truncate text-[11px] font-semibold tabular-nums text-foreground sm:text-xs">
              {formatWeight(roundHalf(startKg), units)}
            </div>
          </div>
          <div className="min-w-0 flex-1 text-right">
            <div className="text-[9px] font-semibold uppercase tracking-[0.14em] text-muted/90">
              {t("step5.trendAxisTarget")}
            </div>
            <div className="mt-0.5 truncate text-[11px] font-semibold tabular-nums text-foreground sm:text-xs">
              {formatWeight(roundHalf(targetKg), units)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Metric({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="group relative flex h-full min-h-0 min-w-0 flex-col overflow-hidden rounded-2xl border border-border/80 bg-surface-2/45 p-3 shadow-[0_1px_0_rgba(255,255,255,0.45)_inset] transition-[background-color,box-shadow,border-color] duration-300 hover:border-accent/25 hover:bg-surface-2/70 hover:shadow-[var(--shadow-sm)] dark:shadow-none sm:p-4">
      <div
        className="pointer-events-none absolute inset-y-3 left-0 w-px bg-gradient-to-b from-accent/50 via-accent/18 to-transparent opacity-90 transition-opacity duration-300 group-hover:opacity-100"
        aria-hidden
      />
      <div className="relative flex min-h-0 flex-1 flex-col pl-2.5 sm:pl-3">
        <div className="shrink-0 text-[9px] font-semibold uppercase tracking-[0.18em] text-muted sm:text-[10px] sm:tracking-[0.22em]">
          {label}
        </div>
        <div className="mt-1.5 flex min-h-[2.5rem] flex-1 items-end sm:mt-2 sm:min-h-[2.75rem]">
          <div className="min-w-0 break-words text-lg font-semibold leading-tight tracking-tight text-foreground tabular-nums sm:text-xl">
            {value}
          </div>
        </div>
        <div className="mt-auto min-h-[2.25rem] shrink-0 pt-1 text-[11px] leading-snug text-muted sm:min-h-[2.5rem] sm:text-xs">
          {sub}
        </div>
      </div>
    </div>
  );
}

function SubscribeModal({
  open,
  onClose,
  onSubscribe,
}: {
  open: boolean;
  onClose: () => void;
  onSubscribe: () => void;
}) {
  const t = useT();
  const locale = useAppStore((s) => s.locale);
  const [plan, setPlan] = useState<"monthly" | "yearly">("yearly");

  const monthly = locale === "zh" ? "¥38 / 月" : "$6.99 / mo";
  const yearly = locale === "zh" ? "¥228 / 年" : "$49.99 / yr";

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button
            type="button"
            aria-label={t("subscribe.closeAria")}
            className="fixed inset-0 z-40 bg-black/25 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <div className="fixed inset-0 z-50 flex items-end justify-center pointer-events-none sm:items-center sm:p-6">
            <motion.div
              className="pointer-events-auto max-h-[min(90dvh,920px)] w-full max-w-xl overflow-y-auto rounded-t-[28px] border border-border bg-surface p-6 shadow-[var(--shadow)] sm:rounded-[28px]"
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 18, scale: 0.985 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
            <div className="flex items-center justify-between">
              <div className="text-base font-semibold text-foreground">
                {t("subscribe.title")}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full px-2 py-1 text-sm text-muted transition hover:bg-surface-2/70 hover:text-foreground"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <PlanCard
                title={t("subscribe.monthly")}
                price={monthly}
                badge={null}
                active={plan === "monthly"}
                onClick={() => setPlan("monthly")}
              />
              <PlanCard
                title={t("subscribe.yearly")}
                price={yearly}
                badge={t("subscribe.save")}
                active={plan === "yearly"}
                onClick={() => setPlan("yearly")}
              />
            </div>

            <div className="mt-5">
              <Button onClick={onSubscribe} className="w-full">
                {t("subscribe.button")}
              </Button>
              <div className="mt-3 text-xs leading-relaxed text-muted">
                {locale === "zh"
                  ? "这是演示版：不会产生真实扣费。订阅按钮点击后 demo 结束。"
                  : "Demo only: no real charge. Clicking Subscribe ends the demo."}
              </div>
            </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}

function PlanCard({
  title,
  price,
  badge,
  active,
  onClick,
}: {
  title: string;
  price: string;
  badge: string | null;
  active: boolean;
  onClick: () => void;
}) {
  const t = useT();
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-2xl border p-4 text-left transition ${
        active
          ? "border-accent/40 bg-surface shadow-[var(--shadow-sm)]"
          : "border-border bg-surface-2/45 hover:bg-surface-2/65"
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="text-sm font-semibold text-foreground">{title}</div>
        {badge && (
          <div className="rounded-full bg-accent/15 px-3 py-1 text-xs font-semibold text-accent">
            {badge}
          </div>
        )}
      </div>
      <div className="mt-2 text-xl font-semibold tracking-tight text-foreground">
        {price}
      </div>
      <div className="mt-1 text-xs text-muted">{t("subscribe.autoRenew")}</div>
    </button>
  );
}

