"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { useT } from "@/lib/i18n/use-t";

const ease = [0.22, 1, 0.36, 1] as const;

export function LandingUseCases() {
  const t = useT();
  const reduce = useReducedMotion();
  const items = useMemo(
    () => [t("landing.usecase.1"), t("landing.usecase.2"), t("landing.usecase.3")],
    [t],
  );

  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (reduce) return;
    if (items.length <= 1) return;
    const id = window.setInterval(() => {
      setIdx((v) => (v + 1) % items.length);
    }, 2600);
    return () => window.clearInterval(id);
  }, [items.length, reduce]);

  const text = items[idx] ?? "";

  if (reduce) {
    return (
      <p className="mx-auto mt-5 max-w-xl text-pretty text-base leading-relaxed text-muted sm:text-lg">
        {items[0]}
      </p>
    );
  }

  return (
    <div className="mx-auto mt-5 max-w-xl">
      <div className="relative h-[1.9em] overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.p
            key={idx}
            initial={{ opacity: 0, y: 10, filter: "blur(2px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -10, filter: "blur(2px)" }}
            transition={{ duration: 0.42, ease }}
            className="text-pretty text-base leading-relaxed text-muted sm:text-lg"
          >
            {text}
          </motion.p>
        </AnimatePresence>
      </div>
      <div className="mt-3 flex justify-center gap-2">
        {items.map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`usecase-${i + 1}`}
            onClick={() => setIdx(i)}
            className="h-1.5 w-1.5 rounded-full bg-border transition hover:bg-muted/60"
            style={{ opacity: i === idx ? 1 : 0.45 }}
          />
        ))}
      </div>
    </div>
  );
}

