"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { useT } from "@/lib/i18n/use-t";
import { useAppStore } from "@/store/app-store";

export function Step4Analyzing() {
  const t = useT();
  const setStep4Sub = useAppStore((s) => s.setStep4Sub);
  const setAnalyzing = useAppStore((s) => s.setAnalyzing);

  const messages = useMemo(
    () => [t("step4.msg.1"), t("step4.msg.2"), t("step4.msg.3"), t("step4.msg.4")],
    [t],
  );

  const [idx, setIdx] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    setAnalyzing(true);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const start = performance.now();
    const duration = 3500;

    let raf = 0;
    const tick = () => {
      const now = performance.now();
      const p = Math.min(1, (now - start) / duration);
      setProgress(p);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const rotate = window.setInterval(() => {
      setIdx((s) => (s + 1) % messages.length);
    }, 980);

    const done = window.setTimeout(() => {
      setAnalyzing(false);
      setStep4Sub(2);
    }, duration);

    return () => {
      document.body.style.overflow = prevOverflow;
      cancelAnimationFrame(raf);
      window.clearInterval(rotate);
      window.clearTimeout(done);
    };
  }, [messages.length, setAnalyzing, setStep4Sub]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-5">
      <div className="pointer-events-none absolute inset-0 bg-background/70 backdrop-blur">
        <div className="absolute -top-40 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-accent/12 blur-3xl" />
        <div className="absolute -bottom-56 right-[-120px] h-[560px] w-[560px] rounded-full bg-accent-2/12 blur-3xl" />
      </div>

      <motion.div
        className="relative z-10 flex w-full max-w-md flex-col items-center justify-center rounded-[var(--radius-lg)] border border-border bg-surface px-5 py-12 text-center shadow-[var(--shadow)]"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="text-xs font-semibold tracking-[0.22em] text-muted">
          {t("step4.title")}
        </div>
        <div className="mt-3 text-2xl font-semibold tracking-tight text-foreground">
          {Math.round(progress * 100)}%
        </div>

        <div className="mt-6 w-full max-w-sm">
          <div className="h-2 overflow-hidden rounded-full bg-surface-2">
            <motion.div
              className="h-full rounded-full bg-accent"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </div>
          <div className="mt-5 min-h-[28px] text-sm text-muted">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                {messages[idx]}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

