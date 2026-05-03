"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { isStep2Valid } from "@/lib/flow-validate";
import { initialStep2Sub, initialStep4Sub, tryFlowInStepBack } from "@/lib/flow-nav";
import { cn } from "@/lib/cn";
import { useT } from "@/lib/i18n/use-t";
import { useAppStore } from "@/store/app-store";
import type { MessageKey } from "@/lib/i18n/messages";
import { FlowDialog } from "./flow-dialog";
import { FlowStage } from "./flow-stage";
import { Step1Basics } from "./step-1-basics";
import { Step2Body } from "./step-2-body";
import { Step3Frequency } from "./step-3-frequency";
import { Step4Analyzing } from "./step-4-analyzing";
import { Step5Report } from "./step-5-report";

type FlowUiMode = "chat" | "classic" | "stage";

export function FlowShell() {
  const t = useT();
  const [hydrated, setHydrated] = useState(false);
  const [uiMode, setUiMode] = useState<FlowUiMode>("stage");

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const step = useAppStore((s) => s.step);
  const setStep = useAppStore((s) => s.setStep);
  const prevStep = useAppStore((s) => s.prevStep);
  const nextStep = useAppStore((s) => s.nextStep);
  const analyzing = useAppStore((s) => s.analyzing);
  const flow = useAppStore((s) => s.flow);
  const setFlow = useAppStore((s) => s.setFlow);
  const setAnalyzing = useAppStore((s) => s.setAnalyzing);
  const resetFlow = useAppStore((s) => s.resetFlow);
  const step2Sub = useAppStore((s) => s.step2Sub);
  const setStep2Sub = useAppStore((s) => s.setStep2Sub);
  const step4Sub = useAppStore((s) => s.step4Sub);
  const setStep4Sub = useAppStore((s) => s.setStep4Sub);

  /** After persist rehydrate, skip one sync so we don't overwrite restored `step2Sub` / `step4Sub` (e.g. report). */
  const prevStepForSubRef = useRef<typeof step | null>(null);
  useEffect(() => {
    if (!hydrated) return;
    const prev = prevStepForSubRef.current;
    if (prev === null) {
      prevStepForSubRef.current = step;
      return;
    }
    if (step === 2 && prev !== 2) {
      setStep2Sub(initialStep2Sub(useAppStore.getState().flow));
    }
    if (step === 4 && prev !== 4 && uiMode !== "classic") {
      setStep4Sub(initialStep4Sub(useAppStore.getState().flow));
    }
    prevStepForSubRef.current = step;
  }, [hydrated, step, setStep2Sub, setStep4Sub, uiMode]);

  useEffect(() => {
    void Promise.resolve(useAppStore.persist.rehydrate()).then(() =>
      setHydrated(true),
    );
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.localStorage.getItem("flowUiMode");
    if (saved === "classic" || saved === "chat" || saved === "stage") {
      void Promise.resolve().then(() => setUiMode(saved));
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem("flowUiMode", uiMode);
  }, [uiMode]);

  useEffect(() => {
    if (!hydrated) return;
    if (searchParams.get("start") === "1") {
      resetFlow();
      router.replace(pathname);
    }
  }, [hydrated, pathname, resetFlow, router, searchParams]);

  /** After policy page: `?ui=` restores chat / classic / stage (and syncs localStorage). */
  useEffect(() => {
    if (!hydrated) return;
    if (searchParams.get("start") === "1") return;
    const ui = searchParams.get("ui");
    if (ui !== "chat" && ui !== "classic" && ui !== "stage") return;
    setUiMode(ui);
    window.localStorage.setItem("flowUiMode", ui);
    router.replace(pathname);
  }, [hydrated, pathname, router, searchParams, setUiMode]);

  /** Classic merged privacy into step 3 — never leave users on removed sub 0. */
  useEffect(() => {
    if (!hydrated || uiMode !== "classic" || step !== 4 || step4Sub !== 0) return;
    if (flow.agreedPrivacy) setStep4Sub(1);
    else setStep(3);
  }, [flow.agreedPrivacy, hydrated, setStep, setStep4Sub, step, step4Sub, uiMode]);

  /** One segment per main step — matches header `Step x/4` (no extra math for step 4 substeps). */
  const progress = useMemo(() => (step / 4) * 100, [step]);

  const canContinue = useMemo(() => {
    if (!hydrated) return false;
    if (step === 1) return Boolean(flow.gender && flow.goal);
    if (step === 2)
      return Boolean(
        flow.ageRange &&
          flow.heightCm &&
          flow.weightKg &&
          flow.targetWeightKg &&
          isStep2Valid(flow),
      );
    if (step === 3)
      return flow.frequency !== undefined && Boolean(flow.agreedPrivacy);
    return false;
  }, [flow, hydrated, step]);

  function onContinue() {
    if (step === 3) {
      setStep(4);
      setStep4Sub(1);
      return;
    }
    nextStep();
  }

  function onBack() {
    if (step === 1 || step === 2 || step === 3 || step === 4) {
      if (
        tryFlowInStepBack(
          step,
          flow,
          setFlow,
          setStep,
          uiMode !== "classic"
            ? { step2Sub, setStep2Sub, step4Sub, setStep4Sub, setAnalyzing }
            : undefined,
        )
      )
        return;
    }
    if (step === 1) return;
    prevStep();
  }

  const showHomeLink =
    uiMode === "chat" ||
    (step === 4 && step4Sub === 2) ||
    (step === 1 && !flow.gender);

  /** Mode switch only on first entry (step 1, before gender); afterwards layout stays fixed. */
  const showUiModePicker = step === 1 && !flow.gender;

  const stageCompact = uiMode === "stage" && (step <= 3 || (step === 4 && step4Sub === 0));

  return (
    <div
      className={cn(
        "flex h-full min-h-0 w-full flex-1 flex-col overflow-x-clip",
        stageCompact
          ? "box-border pb-4 pt-4 sm:pb-6 sm:pt-7"
          : "pb-10 pt-16 sm:pb-14 sm:pt-24",
      )}
    >
      <Container
        className={cn(
          "flex h-full min-h-0 flex-1 flex-col",
          stageCompact && "px-0",
        )}
      >
        <div
          className={cn(
            "relative flex shrink-0 items-center justify-center",
            stageCompact ? "mb-2 px-4 sm:mb-2.5 sm:px-6" : "mb-6 px-10 sm:mb-8 sm:px-14",
          )}
        >
          <div className="absolute left-0 top-1/2 z-10 -translate-y-1/2 whitespace-nowrap">
            {showHomeLink ? (
              <Link
                href="/"
                className="inline-flex shrink-0 text-sm font-medium text-muted transition hover:text-foreground"
                aria-label={t("flow.home")}
              >
                ← {t("flow.home")}
              </Link>
            ) : (
              <button
                type="button"
                onClick={onBack}
                className="inline-flex shrink-0 text-sm font-medium text-muted transition hover:text-foreground"
                aria-label={t("flow.back")}
              >
                ← {t("flow.back")}
              </button>
            )}
          </div>

          <div className="text-xs font-semibold tracking-[0.18em] text-muted">
            {t("flow.step")} {step}/4
          </div>

          {showUiModePicker ? (
            <div className="absolute right-0 top-1/2 hidden -translate-y-1/2 sm:block">
              <div className="inline-flex rounded-full border border-border/60 bg-surface p-1 shadow-[var(--shadow-sm)]">
                <button
                  type="button"
                  onClick={() => setUiMode("chat")}
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold tracking-[0.18em] transition ${
                    uiMode === "chat" ? "bg-surface-2 text-foreground" : "text-muted hover:text-foreground"
                  }`}
                >
                  {t("flow.ui.chat")}
                </button>
                <button
                  type="button"
                  onClick={() => setUiMode("stage")}
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold tracking-[0.18em] transition ${
                    uiMode === "stage" ? "bg-surface-2 text-foreground" : "text-muted hover:text-foreground"
                  }`}
                >
                  {t("flow.ui.stage")}
                </button>
                <button
                  type="button"
                  onClick={() => setUiMode("classic")}
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold tracking-[0.18em] transition ${
                    uiMode === "classic" ? "bg-surface-2 text-foreground" : "text-muted hover:text-foreground"
                  }`}
                >
                  {t("flow.ui.classic")}
                </button>
              </div>
            </div>
          ) : null}
        </div>

        {/* Mobile: same as desktop — only before first choice */}
        {showUiModePicker ? (
          <div
            className={cn(
              "flex shrink-0 justify-end sm:hidden",
              stageCompact ? "mb-2 px-4 sm:mb-2.5 sm:px-6" : "mb-6",
            )}
          >
            <div className="inline-flex rounded-full border border-border/60 bg-surface p-1 shadow-[var(--shadow-sm)]">
              <button
                type="button"
                onClick={() => setUiMode("chat")}
                className={`rounded-full px-3 py-1 text-[11px] font-semibold tracking-[0.18em] transition ${
                  uiMode === "chat" ? "bg-surface-2 text-foreground" : "text-muted hover:text-foreground"
                }`}
              >
                {t("flow.ui.chat")}
              </button>
              <button
                type="button"
                onClick={() => setUiMode("stage")}
                className={`rounded-full px-3 py-1 text-[11px] font-semibold tracking-[0.18em] transition ${
                  uiMode === "stage" ? "bg-surface-2 text-foreground" : "text-muted hover:text-foreground"
                }`}
              >
                {t("flow.ui.stage")}
              </button>
              <button
                type="button"
                onClick={() => setUiMode("classic")}
                className={`rounded-full px-3 py-1 text-[11px] font-semibold tracking-[0.18em] transition ${
                  uiMode === "classic" ? "bg-surface-2 text-foreground" : "text-muted hover:text-foreground"
                }`}
              >
                {t("flow.ui.classic")}
              </button>
            </div>
          </div>
        ) : null}

        <div
          className={cn(
            "w-full shrink-0",
            stageCompact ? "mb-2 px-4 sm:mb-2.5 sm:px-6" : "mb-6 sm:mb-8",
          )}
        >
          {/** Padding on wrapper only: track has no horizontal padding so 100% fill reaches rounded ends. */}
          <div className="h-2 overflow-hidden rounded-full bg-surface-2">
            <motion.div
              className="h-full rounded-full bg-accent"
              initial={false}
              animate={{
                width: progress >= 100 ? "100%" : `${progress}%`,
              }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
        </div>

        {uiMode === "classic" ? (
          step === 4 && step4Sub === 2 ? (
            <div className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`classic-${step}-${step4Sub}`}
                  className="flex min-h-0 flex-1 flex-col"
                  initial={{ opacity: 0, x: 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -14 }}
                  transition={{
                    duration: 0.28,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <Step5Report />
                </motion.div>
              </AnimatePresence>
            </div>
          ) : (
            <Card className="mx-auto flex min-h-0 w-full min-w-[min(100%,22rem)] max-w-2xl flex-1 flex-col">
              <CardHeader className="shrink-0 pb-4">
                <div className="flex items-center justify-between">
                  <div className="w-[72px]" />
                  <div className="text-sm font-semibold text-foreground">{stepTitle(step, step4Sub, t)}</div>
                  <div className="w-[72px]" />
                </div>
              </CardHeader>

              <CardBody className="flex min-h-0 flex-1 flex-col pt-0">
                <div className="relative min-h-0 flex-1">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={`${step}-${step4Sub}`}
                      initial={{ opacity: 0, x: 14 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -14 }}
                      transition={{
                        duration: 0.28,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      {step === 1 && <Step1Basics />}
                      {step === 2 && <Step2Body />}
                      {step === 3 && <Step3Frequency />}
                      {step === 4 && step4Sub === 1 && <Step4Analyzing />}
                    </motion.div>
                  </AnimatePresence>
                </div>

                {step <= 3 && (
                  <div className="mt-6 flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="text-xs text-muted">
                      {hydrated ? "Progress is saved on refresh." : "Loading…"}
                    </div>
                    <Button
                      onClick={onContinue}
                      disabled={!canContinue}
                      className="w-full sm:w-auto"
                    >
                      {t("flow.continue")}
                    </Button>
                  </div>
                )}
              </CardBody>
            </Card>
          )
        ) : (
          <div
            className={cn(
              "mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col",
              stageCompact && "max-w-none",
            )}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={
                  step <= 3 || (step === 4 && step4Sub === 0)
                    ? "flow-main"
                    : `s4-${step4Sub}`
                }
                className="flex min-h-0 flex-1 flex-col"
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                transition={{
                  duration: 0.28,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                {(step === 1 || step === 2 || step === 3 || (step === 4 && step4Sub === 0)) && (
                  <Fragment key={uiMode}>
                    <div
                      className={cn(
                        "flex min-h-0 flex-1 flex-col",
                        uiMode === "chat" ? "" : "hidden",
                      )}
                      aria-hidden={uiMode !== "chat"}
                    >
                      <FlowDialog step={step <= 3 ? step : 4} autoAdvanceAfterBasics />
                    </div>
                    <div
                      className={cn(
                        "flex min-h-0 flex-1 flex-col overflow-x-clip",
                        uiMode === "stage" ? "" : "hidden",
                        stageCompact &&
                          "relative left-1/2 w-[100dvw] max-w-[100dvw] -translate-x-1/2",
                      )}
                      aria-hidden={uiMode !== "stage"}
                    >
                      <FlowStage step={step <= 3 ? step : 4} autoAdvanceAfterBasics />
                    </div>
                  </Fragment>
                )}
                {step === 4 && step4Sub === 1 && (
                  <div className="flex min-h-0 flex-1 flex-col">
                    <Step4Analyzing />
                  </div>
                )}
                {step === 4 && step4Sub === 2 && (
                  <div className="flex min-h-0 flex-1 flex-col">
                    <Step5Report />
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </Container>
    </div>
  );
}

function stepTitle(step: number, step4Sub: number, t: (k: MessageKey) => string) {
  if (step === 1) return t("step1.title");
  if (step === 2) return t("step2.title");
  if (step === 3) return t("step3.title");
  if (step === 4) {
    if (step4Sub === 2) return t("step5.title");
    return t("step4.flowChapter");
  }
  return t("step4.flowChapter");
}

