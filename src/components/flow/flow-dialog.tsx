"use client";

import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { PickerField } from "@/components/ui/picker-field";
import { WheelSheet, type WheelColumn } from "@/components/ui/wheel-sheet";
import { useT } from "@/lib/i18n/use-t";
import type {
  AgeRange,
  FlowData,
  Frequency,
  Gender,
  Goal,
  Step2SubId,
} from "@/store/app-store";
import { useFlowPrivacyHref } from "@/lib/flow-return-href";
import { cn } from "@/lib/cn";
import { useAppStore } from "@/store/app-store";
import {
  DEFAULT_HEIGHT_CM,
  DEFAULT_HEIGHT_CM_IMPERIAL,
  defaultTargetKg,
  defaultWeightKg,
  defaultWeightLbLabel,
  defaultTargetLbLabel,
  metricKgWheelLabel,
} from "@/lib/flow-wheel-defaults";
import {
  cmToFtIn,
  cmToIn,
  ftInToCm,
  kgToLb,
  lbToKg,
  round1,
  roundHalf,
} from "@/lib/units";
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

type Msg = { id: string; from: "bot" | "user"; text: string };

/** Previous bot bubble in transcript (user lines in between are ignored). */
function prevBotMessageId(msgs: Msg[], index: number): string | null {
  for (let j = index - 1; j >= 0; j--) {
    if (msgs[j].from === "bot") return msgs[j].id;
  }
  return null;
}

function pick3(seed: string, a: string, b: string, c: string) {
  // deterministic-ish per answer (stable across rerenders)
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  const r = h % 3;
  return r === 0 ? a : r === 1 ? b : c;
}

function Bubble({
  from,
  avatar,
  children,
}: {
  from: "bot" | "user";
  avatar?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={`flex items-end gap-2 ${from === "user" ? "justify-end" : "justify-start"}`}>
      {from === "bot" ? (
        <div className="flex h-9 w-9 items-center justify-center rounded-full border border-border/60 bg-surface/80 text-sm shadow-[var(--shadow-sm)]">
          {avatar ?? "AF"}
        </div>
      ) : null}
      <div
        className={`max-w-[86%] rounded-[28px] px-[18px] py-3 text-sm leading-relaxed shadow-[0_2px_5px_rgba(0,0,0,0.05)] ${
          from === "user"
            ? "rounded-br-md bg-surface-2 text-foreground"
            : "rounded-bl-md border border-border/70 bg-surface text-foreground"
        }`}
      >
        {children}
      </div>
    </div>
  );
}

const TYPEWRITER_MS_PER_CHAR = 42;

function TypewriterText({
  text,
  enabled,
  onComplete,
}: {
  text: string;
  enabled: boolean;
  onComplete?: () => void;
}) {
  const [len, setLen] = useState(0);
  const doneRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    doneRef.current = false;
    setLen(0);
  }, [text]);

  useEffect(() => {
    if (!enabled) {
      setLen(0);
      doneRef.current = false;
      return;
    }
    if (!text.length) {
      if (!doneRef.current) {
        doneRef.current = true;
        onCompleteRef.current?.();
      }
      return;
    }
    if (len >= text.length) {
      if (!doneRef.current) {
        doneRef.current = true;
        onCompleteRef.current?.();
      }
      return;
    }
    const tid = window.setTimeout(() => setLen((n) => n + 1), TYPEWRITER_MS_PER_CHAR);
    return () => window.clearTimeout(tid);
  }, [enabled, len, text]);

  return <div className="whitespace-pre-line">{text.slice(0, len)}</div>;
}

const choiceRowClass = {
  pair: "mt-4 grid grid-cols-2 gap-2 sm:gap-2.5",
  gender: "mt-4 grid grid-cols-2 gap-2 sm:gap-2.5",
  goal: "mt-4 grid grid-cols-3 gap-1.5 sm:gap-2.5",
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
  compact?: boolean;
  narrow?: boolean;
  relaxed?: boolean;
  caption?: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex h-auto min-h-11 w-full items-center justify-center rounded-full border text-center font-medium transition active:scale-[0.98]",
        compact && "text-[0.7rem] leading-snug sm:text-sm sm:leading-snug",
        !compact && relaxed && "text-xs leading-snug sm:text-sm sm:leading-snug",
        !compact && !relaxed && narrow && "text-[0.65rem] leading-snug sm:text-xs md:text-sm md:leading-snug",
        !compact && !relaxed && !narrow && "text-[0.7rem] leading-snug sm:text-sm sm:leading-snug",
        active
          ? "border-accent/40 bg-[#fff1e0] text-foreground shadow-[0_2px_6px_rgba(0,0,0,0.05)]"
          : "border-[#ffdaa5]/80 bg-white text-[#735e3a] shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:bg-[#fff1e0] hover:border-[#f3b868]",
      )}
    >
      <span
        className={cn(
          "flex w-full min-w-0 flex-col items-center text-center",
          compact &&
            "px-3 py-2 sm:px-4 sm:py-2.5",
          !compact &&
            relaxed &&
            "px-4 py-3 sm:px-5 sm:py-3.5",
          !compact &&
            !relaxed &&
            narrow &&
            "px-2.5 py-2 sm:px-3 sm:py-2.5 md:px-3.5",
          !compact &&
            !relaxed &&
            !narrow &&
            "px-3.5 py-2.5 sm:px-4 sm:py-3",
        )}
      >
        <span
          className={cn(
            "w-full min-w-0",
            caption
              ? "whitespace-normal text-pretty leading-snug"
              : narrow
                ? "line-clamp-2 overflow-hidden whitespace-normal text-pretty leading-snug"
                : relaxed
                  ? "overflow-hidden max-sm:line-clamp-2 max-sm:whitespace-normal max-sm:text-pretty sm:text-ellipsis sm:whitespace-nowrap"
                  : "overflow-hidden text-ellipsis whitespace-nowrap",
          )}
        >
          {children}
        </span>
        {caption ? (
          <span className="mt-0.5 w-full max-w-[min(100%,14rem)] px-1 text-[0.625rem] font-normal leading-tight text-[#735e3a]/85 sm:text-[0.6875rem]">
            {caption}
          </span>
        ) : null}
      </span>
    </button>
  );
}

export function FlowDialog({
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
  const privacyHref = useFlowPrivacyHref();

  const metric = flow.units === "metric";
  const [picker, setPicker] = useState<null | "age" | "heightMetric" | "heightImperial" | "weight" | "target">(null);
  const [pickerDraft, setPickerDraft] = useState<PickerDraft>({});
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [typingDoneIds, setTypingDoneIds] = useState<Set<string>>(() => new Set());
  const askedRef = useRef<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const ageItems = useMemo<AgeRange[]>(
    () => ["18-29", "30-39", "40-49", "50+"],
    [],
  );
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
                  ? t("flow.dialog.frequency")
                  : t("flow.dialog.privacyChatQuestion");

  const botSubtitle =
    node === "gender"
      ? t("step1.gender.hint")
      : node === "privacy"
        ? t("flow.dialog.privacyHint")
        : "";

  const botPromptText = botSubtitle ? `${title}\n${botSubtitle}` : title;

  useEffect(() => {
    const key = `${step}:${node}:${locale}`;
    if (askedRef.current === key) return;
    askedRef.current = key;
    setMsgs((prev) => {
      // Avoid duplicating the same question if user goes back/forth quickly.
      const last = prev[prev.length - 1];
      if (last?.from === "bot" && last.text === botPromptText) return prev;
      return [
        ...prev,
        {
          id: `${Date.now()}-${key}`,
          from: "bot",
          text: botPromptText,
        },
      ];
    });
  }, [botPromptText, locale, node, step]);

  useEffect(() => {
    if (msgs.length === 0) setTypingDoneIds(new Set());
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [msgs.length, node]);

  function sayUser(text: string) {
    setMsgs((m) => [...m, { id: `${Date.now()}-u`, from: "user", text }]);
  }

  function sayBot(text: string) {
    setMsgs((m) => [...m, { id: `${Date.now()}-b`, from: "bot", text }]);
  }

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

  return (
    <div
      className="mx-auto w-full max-w-[650px] rounded-[48px] border border-white/40 bg-white/20 shadow-[0_25px_45px_-12px_rgba(0,0,0,0.16)] backdrop-blur-[2px]"
      style={
        {
          boxShadow:
            "0 25px 45px -12px rgba(0,0,0,0.16), inset 0 1px 1px rgba(255,255,255,0.6)",
        } as CSSProperties
      }
    >
      <div className="m-[14px] flex h-[620px] min-h-0 flex-col overflow-hidden rounded-[44px] border border-border/70 bg-[#fef9f0] shadow-[0_8px_20px_rgba(0,0,0,0.08)]">
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-border/80 bg-white/80 px-5 py-4 backdrop-blur-[8px]">
          <div className="flex h-11 w-11 items-center justify-center rounded-[30px] bg-accent/30 text-[22px] shadow-[0_4px_8px_rgba(0,0,0,0.05)]">
            🧘‍♀️
          </div>
          <div className="text-[1.15rem] font-semibold tracking-tight text-foreground">
            {locale === "zh" ? "健康奇旅 · 对话问卷" : "Health Quest · Chat Survey"}
          </div>
        </div>

        {/* Messages */}
        <div
          ref={scrollRef}
          className="flex min-h-0 flex-1 flex-col space-y-4 overflow-y-auto bg-[#fef9f0] px-5 pb-2 pt-5 [scrollbar-width:thin]"
          style={
            {
              scrollbarColor: "rgba(199,178,139,0.9) rgba(240,226,206,0.9)",
            } as CSSProperties
          }
        >
          {msgs.map((m, i) => {
            const botEnabled =
              prevBotMessageId(msgs, i) === null ||
              typingDoneIds.has(prevBotMessageId(msgs, i)!);
            return (
              <Bubble key={m.id} from={m.from} avatar="AF">
                {m.from === "bot" ? (
                  <TypewriterText
                    text={m.text}
                    enabled={botEnabled}
                    onComplete={() =>
                      setTypingDoneIds((prev) => new Set(prev).add(m.id))
                    }
                  />
                ) : (
                  <div className="whitespace-pre-line">{m.text}</div>
                )}
              </Bubble>
            );
          })}

          {node === "privacy" && (
            <div className="space-y-5 border-t border-border/50 pt-4">
              <p className="text-center text-xs leading-relaxed text-muted">
                <Link
                  href={privacyHref}
                  className="font-semibold text-accent underline decoration-accent/35 underline-offset-4 transition hover:decoration-accent/60"
                >
                  {t("flow.dialog.privacyLink")}
                </Link>
              </p>
              <ChoiceRow layout="pair">
                <ChoiceButton
                  active={Boolean(flow.agreedPrivacy)}
                  onClick={() => {
                    sayUser(t("flow.dialog.yes"));
                    setFlow({ agreedPrivacy: true });
                    sayBot(encourageFor("privacy", "yes"));
                    advance();
                  }}
                >
                  {t("flow.dialog.yes")}
                </ChoiceButton>
                <ChoiceButton
                  onClick={() => {
                    sayUser(t("flow.dialog.no"));
                    setFlow({ agreedPrivacy: false });
                    sayBot(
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

        {/* Options (privacy lives in scroll area with messages) */}
        <div
          className={cn(
            "shrink-0 border-t border-border/70 bg-[#fef9f0] px-5 pb-6 pt-4",
            node === "privacy" && "hidden",
          )}
        >
          {node === "gender" && (
            <ChoiceRow layout="gender">
              {(["male", "female"] as const).map((g) => (
                <ChoiceButton
                  key={g}
                  compact
                  active={flow.gender === g}
                  onClick={() => {
                    const label = t(g === "male" ? "step1.gender.male" : "step1.gender.female");
                    sayUser(label);
                    setFlow({ gender: g as Gender });
                    sayBot(encourageFor("gender", label));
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
                    sayUser(label);
                    setFlow({ goal: g as Goal });
                    sayBot(encourageFor("goal", label));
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
            <div className="flex flex-col gap-4 sm:gap-5">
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
                className="w-full"
                onClick={() => {
                  const val = (effAge ?? "18-29") as AgeRange;
                  setFlow({ ageRange: val });
                  setPickerDraft((d) => {
                    const { ageRange: _, ...r } = d;
                    return r;
                  });
                  setPicker(null);
                  const label = String(val);
                  sayUser(label);
                  sayBot(encourageFor("age", label));
                  setStep2Sub(1);
                }}
              >
                {t("flow.dialog.next")}
              </Button>
            </div>
          )}

          {node === "height" && (
            <div className="flex flex-col gap-4 sm:gap-5">
              <ChoiceRow layout="pair">
                <ChoiceButton
                  active={flow.units === "metric"}
                  onClick={() => {
                    setFlow({ units: "metric" });
                  }}
                >
                  {t("flow.units.metric")}
                </ChoiceButton>
                <ChoiceButton
                  active={flow.units === "imperial"}
                  onClick={() => {
                    setFlow({ units: "imperial" });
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
                className="w-full"
                onClick={() => {
                  const cm =
                    effHeightCm ??
                    (metric ? DEFAULT_HEIGHT_CM : DEFAULT_HEIGHT_CM_IMPERIAL);
                  const heightErr = heightStepMessageKey(cm);
                  if (heightErr) {
                    sayBot(t(heightErr));
                    setPicker(metric ? "heightMetric" : "heightImperial");
                    return;
                  }
                  setFlow({ heightCm: cm });
                  setPickerDraft((d) => {
                    const { heightCm: _, ...r } = d;
                    return r;
                  });
                  const fi = cmToFtIn(cm);
                  const label = metric
                    ? `${Math.round(cm)} cm`
                    : `${fi.ft}′${fi.inch}″`;
                  sayUser(label);
                  sayBot(encourageFor("height", label, cm));
                  setPicker(null);
                  setStep2Sub(2);
                }}
              >
                {t("flow.dialog.next")}
              </Button>
            </div>
          )}

          {node === "weight" && (
            <div className="flex flex-col gap-4 sm:gap-5">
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
                className="w-full"
                onClick={() => {
                  const kg = weightKgEff ?? defaultWeightKg(metric);
                  const weightErr = weightStepMessageKey(kg);
                  if (weightErr) {
                    sayBot(t(weightErr));
                    setPicker("weight");
                    return;
                  }
                  setFlow({ weightKg: kg });
                  setPickerDraft((d) => {
                    const { weightKg: _, ...r } = d;
                    return r;
                  });
                  const labelPart = metric
                    ? pad2(round1(kg).toFixed(1))
                    : String(Math.round(kgToLb(kg)));
                  const label = `${labelPart} ${metric ? "kg" : "lb"}`;
                  sayUser(label);
                  sayBot(encourageFor("weight", label, kg));
                  setPicker(null);
                  setStep2Sub(3);
                }}
              >
                {t("flow.dialog.next")}
              </Button>
            </div>
          )}

          {node === "target" && (
            <div className="flex flex-col gap-4 sm:gap-5">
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
                className="w-full"
                onClick={() => {
                  const kg = targetKgEff ?? defaultTargetKg(metric);
                  const targetErr = targetStepMessageKey(flow, kg);
                  if (targetErr) {
                    sayBot(t(targetErr));
                    setPicker("target");
                    return;
                  }
                  setFlow({ targetWeightKg: kg });
                  setPickerDraft((d) => {
                    const { targetWeightKg: _, ...r } = d;
                    return r;
                  });
                  const labelPart = metric
                    ? pad2(round1(kg).toFixed(1))
                    : String(Math.round(kgToLb(kg)));
                  const label = `${labelPart} ${metric ? "kg" : "lb"}`;
                  sayUser(label);
                  sayBot(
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
            <div className="flex flex-col gap-4 sm:gap-5">
              <ChoiceRow layout="gender">
                {([0, 1, 2, 3] as const).map((f) => (
                  <ChoiceButton
                    key={f}
                    compact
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
                      sayUser(label);
                      setFlow({ frequency: f as Frequency });
                      sayBot(encourageFor("frequency", label));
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

        </div>

        {/* Footer note */}
        <div className="px-5 py-3 text-center text-[11px] text-muted">
          {locale === "zh"
            ? "如实回答，每一句都有暖心鼓励～"
            : "Answer honestly—every step comes with encouragement."}
        </div>
      </div>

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

function pad2(n: string) {
  const [intPart, fracPart = "0"] = n.split(".");
  const ints = intPart.padStart(2, "0");
  return `${ints}.${(fracPart + "0").slice(0, 1)}`;
}

