"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { PickerField } from "@/components/ui/picker-field";
import { WheelSheet, type WheelColumn } from "@/components/ui/wheel-sheet";
import { StageHeroImage } from "@/components/flow/stage-hero-image";
import { useFlowPrivacyHref } from "@/lib/flow-return-href";
import { cn } from "@/lib/cn";
import { useT } from "@/lib/i18n/use-t";
import type {
  AgeRange,
  FlowData,
  Frequency,
  Gender,
  Goal,
  Step2SubId,
} from "@/store/app-store";
import {
  DEFAULT_HEIGHT_CM,
  DEFAULT_HEIGHT_CM_IMPERIAL,
  defaultTargetKg,
  defaultWeightKg,
  defaultTargetLbLabel,
  defaultWeightLbLabel,
  metricKgWheelLabel,
} from "@/lib/flow-wheel-defaults";
import { useAppStore } from "@/store/app-store";
import { cmToFtIn, cmToIn, ftInToCm, kgToLb, lbToKg, round1, roundHalf } from "@/lib/units";
import {
  flowHeightCmItemStrings,
  flowKgWheelStrings,
  flowLbWheelStrings,
  heightStepMessageKey,
  targetStepMessageKey,
  weightStepMessageKey,
} from "@/lib/flow-validate";

type NodeId =
  | "gender"
  | "goal"
  | "units"
  | "age"
  | "height"
  | "weight"
  | "target"
  | "frequency"
  | "privacy";

type Flow = FlowData;

function nextNode(step: 1, flow: Flow): NodeId {
  if (!flow.gender) return "gender";
  if (!flow.goal) return "goal";
  return "goal";
}

type PickerDraft = Partial<
  Pick<FlowData, "ageRange" | "heightCm" | "weightKg" | "targetWeightKg">
>;

function dialogNode(step: 1 | 2 | 3 | 4, flow: Flow, step2Sub: Step2SubId): NodeId {
  if (step === 1) return nextNode(1, flow);
  if (step === 2) return (["age", "height", "weight", "target"] as const)[step2Sub];
  if (step === 3) return "frequency";
  return "privacy";
}

function pick3(seed: string, a: string, b: string, c: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  const r = h % 3;
  return r === 0 ? a : r === 1 ? b : c;
}

function pad2(n: string) {
  const [intPart, fracPart = "0"] = n.split(".");
  const ints = intPart.padStart(2, "0");
  return `${ints}.${(fracPart + "0").slice(0, 1)}`;
}

const easeCurve = [0.22, 1, 0.36, 1] as const;

/** Sparse rings, arc, and dots — same language as landing hero, kept subtle */
function StageMinimalAccents({ reduce }: { reduce: boolean }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <motion.div
        className="absolute left-[6%] top-[22%] hidden h-28 w-28 rounded-full border border-accent/12 md:block lg:h-32 lg:w-32"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, rotate: reduce ? 0 : 360 }}
        transition={
          reduce
            ? { opacity: { duration: 0.6, ease: easeCurve } }
            : {
                opacity: { duration: 0.6, ease: easeCurve },
                rotate: { duration: 64, repeat: Infinity, ease: "linear" },
              }
        }
      />
      <motion.div
        className="absolute right-[8%] top-[30%] hidden h-16 w-16 rounded-full border border-foreground/[0.06] md:block"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, y: reduce ? 0 : [0, -6, 0] }}
        transition={
          reduce
            ? { opacity: { duration: 0.6, delay: 0.1, ease: easeCurve } }
            : {
                opacity: { duration: 0.6, delay: 0.1, ease: easeCurve },
                y: { duration: 9, repeat: Infinity, ease: "easeInOut" },
              }
        }
      />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <motion.span
          key={i}
          className="absolute rounded-full bg-accent-2/30"
          style={{
            left: `${10 + (i * 11) % 78}%`,
            top: `${16 + (i * 13) % 62}%`,
            width: i % 3 === 0 ? 3 : 2,
            height: i % 3 === 0 ? 3 : 2,
          }}
          animate={reduce ? undefined : { opacity: [0.12, 0.45, 0.12], scale: [1, 1.25, 1] }}
          transition={{
            duration: 3.2 + (i % 4) * 0.35,
            repeat: Infinity,
            delay: i * 0.14,
            ease: "easeInOut",
          }}
        />
      ))}
      <svg
        className="absolute -right-[3%] top-[12%] hidden h-[min(260px,30vw)] w-[min(260px,30vw)] text-accent/14 lg:block"
        viewBox="0 0 200 200"
        fill="none"
      >
        <motion.path
          d="M 22 158 Q 100 28 178 102"
          stroke="currentColor"
          strokeWidth="1"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 2.2, ease: easeCurve }}
        />
      </svg>
    </div>
  );
}

function StageBackdrop({ node }: { node: NodeId }) {
  const reduce = useReducedMotion();
  const slow = reduce ? { duration: 0.01 } : { duration: 18, ease: "easeInOut" as const, repeat: Infinity };
  const homeBlend = node === "gender";

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Base: full card wash, or transparent + hero-style wash for gender (merge with page --bg) */}
      {homeBlend ? (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(180,122,75,0.18),transparent_55%)] dark:bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(216,160,112,0.16),transparent_55%)]" />
      ) : (
        <>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_110%_70%_at_50%_-15%,rgba(212,175,120,0.16),transparent_52%),radial-gradient(900px_560px_at_8%_12%,rgba(180,122,75,0.14),transparent_58%),radial-gradient(820px_520px_at_92%_8%,rgba(142,95,61,0.11),transparent_55%),linear-gradient(165deg,#faf8f4_0%,#f2ebe2_38%,#ebe4dc_100%)] dark:bg-[radial-gradient(ellipse_100%_55%_at_50%_0%,rgba(216,160,112,0.14),transparent_58%),radial-gradient(720px_480px_at_0%_100%,rgba(142,95,61,0.10),transparent_55%),linear-gradient(165deg,#0c0a08_0%,#14100d_45%,#100d0b_100%)]" />
          <div className="absolute inset-0 opacity-[0.45] dark:opacity-[0.35] bg-[linear-gradient(rgba(30,26,22,0.028)_1px,transparent_1px),linear-gradient(90deg,rgba(30,26,22,0.028)_1px,transparent_1px)] [background-size:44px_44px] dark:bg-[linear-gradient(rgba(244,238,231,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(244,238,231,0.035)_1px,transparent_1px)] dark:[background-size:44px_44px] [mask-image:radial-gradient(ellipse_85%_65%_at_50%_42%,#000_18%,transparent_72%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(251,246,238,0.35)_100%)] dark:bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(0,0,0,0.5)_100%)]" />
        </>
      )}

      {/* Large soft orbs — homepage LandingHeroMotion style */}
      <motion.div
        className={cn(
          "absolute -left-[20%] top-[8%] h-[min(520px,55vw)] w-[min(520px,55vw)] rounded-full",
          homeBlend ? "bg-accent/[0.07] blur-3xl dark:bg-accent/[0.09]" : "bg-accent/[0.11] blur-[100px] dark:bg-accent/[0.14]",
        )}
        animate={
          reduce
            ? undefined
            : homeBlend
              ? { x: [0, 28, 0], y: [0, 18, 0], scale: [1, 1.06, 1] }
              : { x: [0, 22, 0], y: [0, 16, 0], scale: [1, 1.05, 1] }
        }
        transition={homeBlend ? { duration: 18, repeat: Infinity, ease: "easeInOut" } : slow}
      />
      <motion.div
        className={cn(
          "absolute -right-[18%] bottom-[5%] h-[min(480px,50vw)] w-[min(480px,50vw)] rounded-full",
          homeBlend ? "bg-accent-2/[0.08] blur-3xl dark:bg-accent-2/[0.10]" : "bg-accent-2/[0.09] blur-[100px] dark:bg-accent-2/[0.12]",
        )}
        animate={
          reduce
            ? undefined
            : homeBlend
              ? { x: [0, -22, 0], y: [0, -14, 0], scale: [1, 1.05, 1] }
              : { x: [0, -20, 0], y: [0, -12, 0], scale: [1, 1.04, 1] }
        }
        transition={homeBlend ? { duration: 22, repeat: Infinity, ease: "easeInOut", delay: 1 } : { ...slow, delay: 1.2 }}
      />

      {homeBlend ? (
        <div
          className="absolute inset-0 opacity-[0.35] mix-blend-multiply dark:opacity-[0.12] dark:mix-blend-overlay"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.05'/%3E%3C/svg%3E")`,
          }}
        />
      ) : null}

      <StageMinimalAccents reduce={Boolean(reduce)} />
    </div>
  );
}

const choiceRowClass = {
  /** Two options → one row. */
  pair: "mt-4 grid grid-cols-2 gap-2.5 sm:mt-5 sm:gap-3.5",
  /** Two options → one row. */
  gender: "mt-4 grid grid-cols-2 gap-2 sm:mt-5 sm:gap-3.5",
  /** Three options → one row. */
  goal: "mt-4 grid grid-cols-3 gap-1.5 sm:mt-5 sm:gap-3",
  /** Four options → two rows × two columns (roomier tap targets). */
  frequency: "mt-4 grid grid-cols-2 gap-3 sm:mt-5 sm:gap-4",
} as const;

function ChoiceRow({
  layout,
  children,
}: {
  layout: keyof typeof choiceRowClass;
  children: ReactNode;
}) {
  return <div className={choiceRowClass[layout]}>{children}</div>;
}

function ChoiceButton({
  active,
  compact,
  narrow,
  relaxed,
  caption,
  onClick,
  children,
}: {
  active?: boolean;
  /** Tighter padding / min-height on small screens (e.g. gender in two columns). */
  compact?: boolean;
  /** Three-column row (goal): slightly smaller type on narrow widths. */
  narrow?: boolean;
  /** Workout frequency: larger cards and type. */
  relaxed?: boolean;
  /** Second line (e.g. unit input hint). */
  caption?: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <motion.button
      type="button"
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.988 }}
      onClick={onClick}
      className={cn(
        "group relative flex h-auto min-h-11 w-full overflow-hidden rounded-2xl border text-center transition-all duration-300 sm:rounded-[1.35rem]",
        "shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_6px_28px_rgba(30,26,22,0.06)]",
        "dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_8px_32px_rgba(0,0,0,0.22)]",
        active
          ? "border-accent/40 bg-gradient-to-br from-white/95 via-white/82 to-white/65 backdrop-blur-xl dark:from-white/[0.14] dark:via-white/[0.09] dark:to-white/[0.05]"
          : "border-white/65 bg-white/50 backdrop-blur-xl hover:border-accent/35 hover:bg-white/78 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.65),0_12px_36px_-8px_rgba(30,26,22,0.12)] dark:border-white/[0.09] dark:bg-white/[0.06] dark:hover:border-white/18 dark:hover:bg-white/[0.1]",
      )}
    >
      <div
        className={cn(
          "pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100",
          active ? "opacity-100" : "",
          "bg-[radial-gradient(520px_120px_at_20%_0%,rgba(180,122,75,0.10),transparent_55%)]",
        )}
      />
      {active ? (
        <span
          className="absolute inset-y-3 left-0 w-[3px] rounded-full bg-gradient-to-b from-accent via-accent to-accent-2 sm:inset-y-3.5"
          aria-hidden
        />
      ) : (
        <span
          className="absolute inset-y-3 left-0 w-px rounded-full bg-gradient-to-b from-transparent via-border/60 to-transparent opacity-70 group-hover:via-accent/25 dark:via-white/10 sm:inset-y-3.5"
          aria-hidden
        />
      )}
      <span
        className={cn(
          "relative flex min-h-0 flex-1 flex-col items-center justify-center font-medium tracking-tight text-foreground",
          compact
            ? "px-3 py-2.5 text-[0.8125rem] leading-snug sm:px-4 sm:py-3.5 sm:text-base sm:leading-snug"
            : narrow
              ? "px-2 py-2.5 text-[0.6875rem] leading-snug sm:px-2.5 sm:py-3 sm:text-[0.8125rem] md:px-3 md:text-[0.9375rem] md:leading-snug"
              : relaxed
                ? "px-4 py-3.5 text-[0.9375rem] leading-snug sm:px-5 sm:py-4 sm:text-base sm:leading-snug"
                : "px-3.5 py-3 text-[0.8125rem] leading-snug sm:px-4 sm:py-3.5 sm:text-[0.9375rem] sm:leading-snug",
        )}
      >
        <span
          className={cn(
            "w-full min-w-0 max-w-full px-1 py-0.5 text-center sm:px-1.5",
            caption
              ? "whitespace-normal text-pretty leading-snug"
              : narrow
                ? "line-clamp-2 whitespace-normal text-pretty leading-snug"
                : relaxed
                  ? "overflow-hidden max-sm:line-clamp-2 max-sm:whitespace-normal max-sm:text-pretty sm:whitespace-nowrap sm:text-ellipsis"
                  : "overflow-hidden text-ellipsis whitespace-nowrap",
          )}
        >
          {children}
        </span>
        {caption ? (
          <span className="mt-0.5 w-full max-w-[min(100%,14rem)] px-1 text-center text-[0.625rem] font-normal leading-tight text-muted sm:text-[0.6875rem]">
            {caption}
          </span>
        ) : null}
      </span>
    </motion.button>
  );
}

export function FlowStage({
  step,
  autoAdvanceAfterBasics = true,
}: {
  step: 1 | 2 | 3 | 4;
  autoAdvanceAfterBasics?: boolean;
}) {
  const t = useT();
  const locale = useAppStore((s) => s.locale);
  const flow = useAppStore((s) => s.flow);
  const setFlow = useAppStore((s) => s.setFlow);
  const setStep = useAppStore((s) => s.setStep);
  const step2Sub = useAppStore((s) => s.step2Sub);
  const setStep2Sub = useAppStore((s) => s.setStep2Sub);
  const setStep4Sub = useAppStore((s) => s.setStep4Sub);

  const node = useMemo(() => dialogNode(step, flow, step2Sub), [flow, step, step2Sub]);
  const metric = flow.units === "metric";
  const reduce = useReducedMotion();
  const privacyHref = useFlowPrivacyHref();

  const [picker, setPicker] = useState<null | "age" | "heightMetric" | "heightImperial" | "weight" | "target">(null);
  const [pickerDraft, setPickerDraft] = useState<PickerDraft>({});
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  const ageItems = useMemo<AgeRange[]>(() => ["18-29", "30-39", "40-49", "50+"], []);
  const cmItems = useMemo(() => flowHeightCmItemStrings(), []);
  const ftItems = useMemo(() => ["4", "5", "6", "7"], []);
  const inItems = useMemo(() => Array.from({ length: 12 }, (_, i) => String(i)), []);
  const kgItems = useMemo(() => flowKgWheelStrings(), []);
  const lbItems = useMemo(() => flowLbWheelStrings(), []);

  const effAge = pickerDraft.ageRange ?? flow.ageRange;
  const effHeightCm = pickerDraft.heightCm ?? flow.heightCm;
  const weightKgEff = pickerDraft.weightKg ?? flow.weightKg;
  const targetKgEff = pickerDraft.targetWeightKg ?? flow.targetWeightKg;

  const heightFtIn = useMemo(
    () => (effHeightCm ? cmToFtIn(effHeightCm) : { ft: 5, inch: 6 }),
    [effHeightCm],
  );

  const heightMetricValue = effHeightCm ? String(Math.round(effHeightCm)) : "";
  const heightImperialValue = effHeightCm ? `${heightFtIn.ft}′${heightFtIn.inch}″` : "";

  const weightValue = metric
    ? weightKgEff
      ? pad2(round1(weightKgEff).toFixed(1))
      : ""
    : weightKgEff
      ? String(Math.round(kgToLb(weightKgEff)))
      : "";

  const targetValue = metric
    ? targetKgEff
      ? pad2(round1(targetKgEff).toFixed(1))
      : ""
    : targetKgEff
      ? String(Math.round(kgToLb(targetKgEff)))
      : "";

  const columns: WheelColumn[] = useMemo(() => {
    if (picker === "age") {
      return [
        {
          id: "age",
          items: ageItems as unknown as string[],
          value: (effAge ?? ageItems[0]) as unknown as string,
          onChange: (next) =>
            setPickerDraft((d) => ({ ...d, ageRange: next as AgeRange })),
        },
      ];
    }
    if (picker === "heightMetric") {
      return [
        {
          id: "cm",
          label: "cm",
          items: cmItems,
          value: heightMetricValue || String(DEFAULT_HEIGHT_CM),
          onChange: (next) =>
            setPickerDraft((d) => ({ ...d, heightCm: Number(next) })),
        },
      ];
    }
    if (picker === "heightImperial") {
      return [
        {
          id: "ft",
          label: "ft",
          items: ftItems,
          value: String(heightFtIn.ft),
          onChange: (next) => {
            const cm = ftInToCm(Number(next), heightFtIn.inch);
            setPickerDraft((d) => ({ ...d, heightCm: Math.round(cm) }));
          },
        },
        {
          id: "in",
          label: "in",
          items: inItems,
          value: String(heightFtIn.inch),
          onChange: (next) => {
            const cm = ftInToCm(heightFtIn.ft, Number(next));
            setPickerDraft((d) => ({ ...d, heightCm: Math.round(cm) }));
          },
        },
      ];
    }
    if (picker === "weight") {
      return [
        {
          id: metric ? "kg" : "lb",
          label: metric ? "kg" : "lb",
          items: metric ? kgItems : lbItems,
          value:
            weightValue ||
            (metric
              ? metricKgWheelLabel(defaultWeightKg(metric))
              : defaultWeightLbLabel()),
          onChange: (next) =>
            setPickerDraft((d) => ({
              ...d,
              weightKg: metric ? Number(next) : lbToKg(Number(next)),
            })),
        },
      ];
    }
    return [
      {
        id: metric ? "kg" : "lb",
        label: metric ? "kg" : "lb",
        items: metric ? kgItems : lbItems,
        value:
          targetValue ||
          (metric
            ? metricKgWheelLabel(defaultTargetKg(metric))
            : defaultTargetLbLabel()),
        onChange: (next) =>
          setPickerDraft((d) => ({
            ...d,
            targetWeightKg: metric ? Number(next) : lbToKg(Number(next)),
          })),
      },
    ];
  }, [
    ageItems,
    cmItems,
    effAge,
    effHeightCm,
    ftItems,
    heightFtIn.ft,
    heightFtIn.inch,
    heightMetricValue,
    inItems,
    kgItems,
    lbItems,
    metric,
    picker,
    targetValue,
    weightValue,
  ]);

  function advance() {
    if (step === 2) setStep(3);
    else if (step === 4) setStep4Sub(1);
  }

  function showToast(text: string) {
    setToast(text);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), reduce ? 0 : 4200);
  }

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const title =
    node === "gender"
      ? t("step1.gender")
      : node === "goal"
        ? t("step1.goal")
        : node === "age"
            ? t("flow.dialog.age")
            : node === "height"
              ? t("flow.dialog.height")
              : node === "weight"
                ? t("flow.dialog.weight")
                : node === "target"
                  ? t("flow.dialog.target")
                  : node === "frequency"
                    ? t("step3.title")
                    : `${t("flow.dialog.privacyQBefore")}${t("flow.dialog.privacyLink")}${t("flow.dialog.privacyQAfter")}`;

  const hint =
    node === "gender"
      ? t("step1.gender.hint")
      : node === "goal"
        ? t("step1.goal.hint")
        : node === "height"
          ? ""
          : node === "weight"
            ? t("flow.fieldHintLine.weight")
            : node === "target"
              ? t("flow.fieldHintLine.target")
              : node === "privacy"
                ? t("flow.dialog.privacyHint")
                : t("flow.dialog.hint");

  function encourageFor(kind: NodeId, valueText: string, raw?: number) {
    const seed = `${kind}:${valueText}:${raw ?? ""}:${locale}`;
    if (kind === "weight" && raw != null) {
      if (raw < 50) {
        return locale === "zh"
          ? pick3(seed, "哇，看起来很苗条！我们会用更温和的节奏来估算。", "身材很轻盈呀～我会给你一个更稳的趋势预估。", "很棒，体重很轻，我们按可持续的节奏来做分析。")
          : pick3(seed, "You’re pretty lean—nice. I’ll keep the pace gentle and realistic.", "That’s quite light—in a good way. Let’s estimate a calm, sustainable pace.", "Looking lean. I’ll tailor the trend to stay sustainable.");
      }
      if (raw > 90) {
        return locale === "zh"
          ? pick3(seed, "收到，我们用更稳、更安全的节奏来估算。", "好的，我会按更可持续的节奏来推算趋势。", "了解，我们会给出更稳妥的预测。")
          : pick3(seed, "Got it. We’ll estimate a steady, sustainable pace.", "Noted—I'll keep the plan realistic and steady.", "Thanks. We’ll model a calm, sustainable trend.");
      }
      return locale === "zh"
        ? pick3(seed, "好的，这个数值很清晰。我们继续。", "收到～我们继续下一步。", "明白了，继续吧。")
        : pick3(seed, "Perfect—thanks. Let’s keep going.", "Got it. Next question.", "Nice. Moving on.");
    }
    if (kind === "height") {
      return locale === "zh"
        ? pick3(seed, "了解～这会影响 BMI 与趋势计算。", "收到，我们用它来做更准确的估算。", "好的，这个信息很关键。")
        : pick3(seed, "Great—this helps with BMI and trend math.", "Got it. That makes the estimate more accurate.", "Nice. That’s a key input for the analysis.");
    }
    if (kind === "age") {
      return locale === "zh"
        ? pick3(seed, "收到～我会按更贴近你的年龄段来估算节奏。", "了解，这能让建议更贴合。", "好的，我们继续。")
        : pick3(seed, "Thanks—this helps personalize the pace.", "Got it. That makes the guidance more tailored.", "Perfect. Moving on.");
    }
    if (kind === "gender") {
      return locale === "zh"
        ? pick3(seed, "收到。我们会用它来让估算更贴合。", "了解～这能帮助我更准确地分析。", "好的，继续下一题。")
        : pick3(seed, "Got it—this helps tailor the estimate.", "Thanks. That improves accuracy.", "Perfect. Next one.");
    }
    if (kind === "goal") {
      return locale === "zh"
        ? pick3(seed, "目标很明确～我们一步步把趋势算出来。", "收到！我会按这个目标给你节奏预估。", "好，我们按这个方向继续。")
        : pick3(seed, "Nice—clear goal. Let’s build the trend around it.", "Got it. I’ll tailor the pace to that goal.", "Perfect. We’ll estimate based on that direction.");
    }
    if (kind === "frequency") {
      return locale === "zh"
        ? pick3(seed, "收到，这会影响我们给出的每周节奏。", "了解～频率越稳定，趋势越可控。", "好的，继续最后一步。")
        : pick3(seed, "Got it—this affects the weekly pace.", "Nice. Consistency makes trends easier to manage.", "Perfect. One last step.");
    }
    if (kind === "privacy") {
      return locale === "zh"
        ? pick3(seed, "谢谢你的信任，我们开始生成报告。", "收到，我们这就生成你的报告预览。", "明白了，开始分析！")
        : pick3(seed, "Thanks—generating your report preview now.", "Got it. Let’s generate the report.", "Perfect. Starting analysis!");
    }
    return "";
  }

  const ease = [0.22, 1, 0.36, 1] as const;

  const stepChapter =
    step === 1
      ? t("step1.title")
      : step === 2
        ? t("step2.title")
        : step === 3
          ? t("step3.title")
          : t("step4.flowChapter");

  const genderBlend = node === "gender";

  return (
    <div
      className={cn(
        "relative flex min-h-0 w-full flex-1 flex-col overflow-x-clip",
        genderBlend
          ? "rounded-none border-0 bg-transparent shadow-none ring-0"
          : "rounded-[1.5rem] border border-white/50 bg-gradient-to-b from-white/[0.18] to-white/[0.06] shadow-[0_32px_64px_-20px_rgba(20,16,12,0.18),inset_0_1px_0_0_rgba(255,255,255,0.55)] ring-1 ring-black/[0.04] backdrop-blur-2xl dark:border-white/[0.09] dark:from-white/[0.07] dark:to-white/[0.02] dark:shadow-[0_32px_64px_-16px_rgba(0,0,0,0.55),inset_0_1px_0_0_rgba(255,255,255,0.06)] dark:ring-white/[0.06] sm:rounded-[2.5rem]",
      )}
    >
      {!genderBlend ? (
        <>
          <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/80 to-transparent opacity-90 dark:via-white/20" />
          <div className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_80px_rgba(180,122,75,0.06)] dark:shadow-[inset_0_0_100px_rgba(0,0,0,0.35)]" />
        </>
      ) : null}
      <StageBackdrop node={node} />

      <div className="relative z-10 mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col overflow-x-clip px-4 pb-5 pt-4 sm:px-6 sm:pb-6 sm:pt-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${step}:${node}`}
            initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -16, filter: "blur(8px)" }}
            transition={{ duration: reduce ? 0.01 : 0.58, ease }}
            className="flex min-h-0 flex-1 flex-col overflow-x-clip"
          >
            <div className="shrink-0 text-center">
              <div className="mx-auto flex flex-col items-center gap-1.5 sm:gap-2">
                <div className="h-px w-16 bg-gradient-to-r from-transparent via-accent/50 to-transparent sm:w-20" />
                <div className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/45 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.26em] text-muted shadow-sm backdrop-blur-md dark:border-white/[0.1] dark:bg-white/[0.06] dark:text-muted sm:gap-2.5 sm:px-4 sm:py-1.5 sm:tracking-[0.3em]">
                  <span className="bg-gradient-to-r from-accent to-accent-2 bg-clip-text font-medium tabular-nums tracking-[0.2em] text-transparent">
                    {String(step).padStart(2, "0")}
                  </span>
                  <span className="h-3 w-px shrink-0 bg-border/70 dark:bg-white/15" aria-hidden />
                  <span className="max-w-[12rem] truncate font-medium normal-case tracking-[0.12em] text-foreground/80 dark:text-foreground/75 sm:max-w-[14rem]">
                    {stepChapter}
                  </span>
                </div>
              </div>
              {node === "privacy" ? (
                <h2 className="mx-auto mt-2 max-w-2xl text-balance text-lg font-semibold leading-snug tracking-normal text-foreground sm:mt-3 sm:text-xl md:text-2xl">
                  {t("flow.dialog.privacyQBefore")}
                  <Link
                    href={privacyHref}
                    className="font-semibold text-accent underline decoration-accent/35 underline-offset-4 transition hover:decoration-accent/60"
                  >
                    {t("flow.dialog.privacyLink")}
                  </Link>
                  {t("flow.dialog.privacyQAfter")}
                </h2>
              ) : (
                <h2 className="mx-auto mt-2 max-w-2xl text-balance text-lg font-semibold leading-snug tracking-normal text-foreground sm:mt-3 sm:text-xl md:text-2xl">
                  {title}
                </h2>
              )}
              {node === "height" ? (
                <p className="mx-auto mt-1.5 w-full max-w-xl overflow-x-auto whitespace-nowrap text-center text-xs font-light leading-snug text-muted sm:mt-2 sm:text-sm sm:leading-relaxed">
                  {metric
                    ? t("flow.fieldHintLine.heightMetric")
                    : t("flow.fieldHintLine.heightImperial")}
                </p>
              ) : (
                <p className="mx-auto mt-1.5 max-w-xl text-pretty text-xs font-light leading-snug text-muted sm:mt-2 sm:text-sm sm:leading-relaxed">
                  {hint}
                </p>
              )}
              <StageHeroImage node={node} locale={locale} compact className="mt-2 sm:mt-3" />
              <div className="mx-auto mt-2 h-px w-full max-w-xs bg-gradient-to-r from-transparent via-border/80 to-transparent dark:via-white/10 sm:mt-2.5" />
            </div>

            <div className="mt-2 shrink-0 pb-1 sm:mt-3">
              {node === "gender" && (
                <ChoiceRow layout="gender">
                  {(["male", "female"] as const).map((g) => (
                    <ChoiceButton
                      key={g}
                      compact
                      active={flow.gender === g}
                      onClick={() => {
                        const label = t(g === "male" ? "step1.gender.male" : "step1.gender.female");
                        setFlow({ gender: g as Gender });
                        showToast(encourageFor("gender", label));
                      }}
                    >
                      {t(g === "male" ? "step1.gender.male" : "step1.gender.female")}
                    </ChoiceButton>
                  ))}
                </ChoiceRow>
              )}

              {node === "goal" && (
                <ChoiceRow layout="goal">
                  {(["lose", "gain", "tone"] as const).map((g) => (
                    <ChoiceButton
                      key={g}
                      narrow
                      active={flow.goal === g}
                      onClick={() => {
                        const label = t(
                          g === "lose"
                            ? "step1.goal.lose"
                            : g === "gain"
                              ? "step1.goal.gain"
                              : "step1.goal.tone",
                        );
                        setFlow({ goal: g as Goal });
                        showToast(encourageFor("goal", label));
                        if (autoAdvanceAfterBasics) setStep(2);
                      }}
                    >
                      {t(
                        g === "lose"
                          ? "step1.goal.lose"
                          : g === "gain"
                            ? "step1.goal.gain"
                            : "step1.goal.tone",
                      )}
                    </ChoiceButton>
                  ))}
                </ChoiceRow>
              )}

              {node === "age" && (
                <div className="mx-auto flex w-full max-w-md flex-col gap-4 sm:gap-5">
                  <PickerField
                    value={effAge}
                    placeholder={t("flow.fieldHint.age")}
                    onClick={() => {
                      setPickerDraft((d) => ({
                        ...d,
                        ageRange: flow.ageRange ?? ageItems[0],
                      }));
                      setPicker("age");
                    }}
                  />
                  <Button
                    size="sm"
                    className="w-full"
                    onClick={() => {
                      const val = (effAge ?? "18-29") as AgeRange;
                      setFlow({ ageRange: val });
                      setPickerDraft((d) => {
                        const { ageRange: _, ...r } = d;
                        return r;
                      });
                      setPicker(null);
                      showToast(encourageFor("age", String(val)));
                      setStep2Sub(1);
                    }}
                  >
                    {t("flow.dialog.next")}
                  </Button>
                </div>
              )}

              {node === "height" && (
                <div className="mx-auto flex w-full max-w-md flex-col gap-3 sm:gap-4">
                  <ChoiceRow layout="pair">
                    <ChoiceButton
                      active={flow.units === "metric"}
                      onClick={() => {
                        setFlow({ units: "metric" });
                        showToast(locale === "zh" ? "好的，我们用公制来算。" : "Great—metric it is.");
                      }}
                    >
                      {t("flow.units.metric")}
                    </ChoiceButton>
                    <ChoiceButton
                      active={flow.units === "imperial"}
                      onClick={() => {
                        setFlow({ units: "imperial" });
                        showToast(
                          locale === "zh"
                            ? "好的，我们用英制来填，你的数据会自动换算。"
                            : "Great—imperial works. We’ll convert automatically.",
                        );
                      }}
                    >
                      {t("flow.units.imperial")}
                    </ChoiceButton>
                  </ChoiceRow>

                  <PickerField
                    textAlign="center"
                    value={
                      metric
                        ? heightMetricValue
                          ? `${heightMetricValue} cm`
                          : undefined
                        : heightImperialValue
                          ? heightImperialValue
                          : undefined
                    }
                    placeholder={
                      metric ? t("flow.fieldHint.heightMetric") : t("flow.fieldHint.heightImperial")
                    }
                    onClick={() => {
                      const base =
                        flow.heightCm ??
                        (metric ? DEFAULT_HEIGHT_CM : DEFAULT_HEIGHT_CM_IMPERIAL);
                      setPickerDraft((d) => ({ ...d, heightCm: base }));
                      setPicker(metric ? "heightMetric" : "heightImperial");
                    }}
                  />
                  {!metric ? (
                    <div className="space-y-0.5 text-center text-xs leading-relaxed text-muted">
                      <p>
                        {effHeightCm
                          ? `${Math.round(cmToIn(effHeightCm))} in`
                          : t("flow.fieldHint.heightFtInLegend")}
                      </p>
                    </div>
                  ) : null}
                  <Button
                    size="sm"
                    className="w-full"
                    onClick={() => {
                      const cm =
                        effHeightCm ??
                        (metric ? DEFAULT_HEIGHT_CM : DEFAULT_HEIGHT_CM_IMPERIAL);
                      const heightErr = heightStepMessageKey(cm);
                      if (heightErr) {
                        showToast(t(heightErr));
                        setPicker(metric ? "heightMetric" : "heightImperial");
                        return;
                      }
                      setFlow({ heightCm: cm });
                      setPickerDraft((d) => {
                        const { heightCm: _, ...r } = d;
                        return r;
                      });
                      const label = metric ? `${heightMetricValue} cm` : heightImperialValue;
                      showToast(encourageFor("height", label, cm));
                      setPicker(null);
                      setStep2Sub(2);
                    }}
                  >
                    {t("flow.dialog.next")}
                  </Button>
                </div>
              )}

              {node === "weight" && (
                <div className="mx-auto flex w-full max-w-md flex-col gap-4 sm:gap-5">
                  <PickerField
                    value={weightValue ? `${weightValue} ${metric ? "kg" : "lb"}` : undefined}
                    placeholder={
                      metric ? t("flow.fieldHint.weightMetric") : t("flow.fieldHint.weightImperial")
                    }
                    onClick={() => {
                      const kg = flow.weightKg ?? defaultWeightKg(metric);
                      setPickerDraft((d) => ({ ...d, weightKg: kg }));
                      setPicker("weight");
                    }}
                  />
                  <Button
                    size="sm"
                    className="w-full"
                    onClick={() => {
                      const kg = weightKgEff ?? defaultWeightKg(metric);
                      const weightErr = weightStepMessageKey(kg);
                      if (weightErr) {
                        showToast(t(weightErr));
                        setPicker("weight");
                        return;
                      }
                      setFlow({ weightKg: kg });
                      setPickerDraft((d) => {
                        const { weightKg: _, ...r } = d;
                        return r;
                      });
                      const label = `${weightValue} ${metric ? "kg" : "lb"}`;
                      showToast(encourageFor("weight", label, kg));
                      setPicker(null);
                      setStep2Sub(3);
                    }}
                  >
                    {t("flow.dialog.next")}
                  </Button>
                </div>
              )}

              {node === "target" && (
                <div className="mx-auto flex w-full max-w-md flex-col gap-4 sm:gap-5">
                  <PickerField
                    value={targetValue ? `${targetValue} ${metric ? "kg" : "lb"}` : undefined}
                    placeholder={
                      metric ? t("flow.fieldHint.targetMetric") : t("flow.fieldHint.targetImperial")
                    }
                    onClick={() => {
                      const kg = flow.targetWeightKg ?? defaultTargetKg(metric);
                      setPickerDraft((d) => ({ ...d, targetWeightKg: kg }));
                      setPicker("target");
                    }}
                  />
                  <Button
                    size="sm"
                    className="w-full"
                    onClick={() => {
                      const kg = targetKgEff ?? defaultTargetKg(metric);
                      const targetErr = targetStepMessageKey(flow, kg);
                      if (targetErr) {
                        showToast(t(targetErr));
                        setPicker("target");
                        return;
                      }
                      setFlow({ targetWeightKg: kg });
                      setPickerDraft((d) => {
                        const { targetWeightKg: _, ...r } = d;
                        return r;
                      });
                      const label = `${targetValue} ${metric ? "kg" : "lb"}`;
                      showToast(
                        locale === "zh"
                          ? pick3(
                              `target:${label}:${kg}`,
                              "目标很清晰，我们继续～",
                              "收到这个目标，我们马上算趋势。",
                              "好的，按这个目标来做预测。",
                            )
                          : pick3(
                              `target:${label}:${kg}`,
                              "Clear target—nice. Let’s continue.",
                              "Got it. We’ll compute the trend based on that.",
                              "Perfect. We’ll estimate toward that target.",
                            ),
                      );
                      setPicker(null);
                      advance();
                    }}
                  >
                    {t("flow.dialog.next")}
                  </Button>
                </div>
              )}

              {node === "frequency" && (
                <div className="mx-auto flex w-full max-w-lg flex-col gap-4 sm:max-w-xl sm:gap-6">
                  <ChoiceRow layout="frequency">
                    {([0, 1, 2, 3] as const).map((f) => (
                      <ChoiceButton
                        key={f}
                        relaxed
                        active={flow.frequency === f}
                        onClick={() => {
                          const label = t(
                            f === 0
                              ? "step3.freq.0"
                              : f === 1
                                ? "step3.freq.1"
                                : f === 2
                                  ? "step3.freq.2"
                                  : "step3.freq.3",
                          );
                          setFlow({ frequency: f as Frequency });
                          showToast(encourageFor("frequency", label));
                          setStep(4);
                          setStep4Sub(0);
                        }}
                      >
                        {t(
                          f === 0
                            ? "step3.freq.0"
                            : f === 1
                              ? "step3.freq.1"
                              : f === 2
                                ? "step3.freq.2"
                                : "step3.freq.3",
                        )}
                      </ChoiceButton>
                    ))}
                  </ChoiceRow>
                </div>
              )}

              {node === "privacy" && (
                <div className="mx-auto flex w-full max-w-xl flex-col gap-4 sm:gap-6">
                  <ChoiceRow layout="pair">
                    <ChoiceButton
                      active={Boolean(flow.agreedPrivacy)}
                      onClick={() => {
                        setFlow({ agreedPrivacy: true });
                        showToast(encourageFor("privacy", "yes"));
                        advance();
                      }}
                    >
                      {t("flow.dialog.yes")}
                    </ChoiceButton>
                    <ChoiceButton
                      onClick={() => {
                        setFlow({ agreedPrivacy: false });
                        showToast(
                          locale === "zh"
                            ? "没关系～同意后我才能继续生成报告噢。"
                            : "No worries—once you agree, I can generate the report.",
                        );
                      }}
                    >
                      {t("flow.dialog.no")}
                    </ChoiceButton>
                  </ChoiceRow>
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {toast && (
          <motion.div
            className="pointer-events-none fixed bottom-24 left-1/2 z-50 w-[min(520px,calc(100vw-32px))] -translate-x-1/2 rounded-[1.25rem] border border-white/60 bg-white/80 px-5 py-3.5 text-center text-sm font-medium leading-snug tracking-tight text-foreground shadow-[0_24px_48px_-12px_rgba(30,26,22,0.15)] backdrop-blur-xl dark:border-white/12 dark:bg-surface/90 dark:shadow-[0_24px_48px_-8px_rgba(0,0,0,0.45)]"
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.985 }}
            transition={{ duration: 0.28, ease }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      <WheelSheet
        open={picker != null}
        title={
          picker === "age"
            ? t("flow.dialog.age")
            : picker === "heightMetric" || picker === "heightImperial"
              ? t("flow.dialog.height")
              : picker === "weight"
                ? t("flow.dialog.weight")
                : t("flow.dialog.target")
        }
        columns={columns}
        onClose={() => setPicker(null)}
      />
    </div>
  );
}
