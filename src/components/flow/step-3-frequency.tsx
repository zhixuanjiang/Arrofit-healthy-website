"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useFlowPrivacyHref } from "@/lib/flow-return-href";
import { useT } from "@/lib/i18n/use-t";
import { useAppStore, type Frequency } from "@/store/app-store";

export function Step3Frequency() {
  const t = useT();
  const privacyHref = useFlowPrivacyHref();
  const flow = useAppStore((s) => s.flow);
  const setFlow = useAppStore((s) => s.setFlow);

  const options: Array<{ id: Frequency; title: string }> = [
    { id: 0, title: t("step3.freq.0") },
    { id: 1, title: t("step3.freq.1") },
    { id: 2, title: t("step3.freq.2") },
    { id: 3, title: t("step3.freq.3") },
  ];

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <div className="text-sm font-semibold text-foreground">{t("step3.title")}</div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2">
          {options.map((o) => (
            <motion.button
              key={o.id}
              type="button"
              onClick={() => setFlow({ frequency: o.id })}
              whileTap={{ scale: 0.99 }}
              className={`relative overflow-hidden rounded-2xl border px-4 py-4 text-left shadow-[var(--shadow-sm)] transition ${
                flow.frequency === o.id
                  ? "border-accent/40 bg-surface"
                  : "border-border bg-surface hover:bg-surface-2/50"
              }`}
            >
              {flow.frequency === o.id && (
                <motion.span
                  layoutId="freq-choice-ring"
                  className="pointer-events-none absolute inset-0 rounded-2xl ring-2 ring-accent/25"
                  transition={{ type: "spring" as const, stiffness: 400, damping: 30 }}
                />
              )}
              <div className="relative z-10 text-sm font-semibold text-foreground">{o.title}</div>
            </motion.button>
          ))}
        </div>
      </div>

      <div className="flex flex-col items-center border-t border-border/60 pt-6">
        <label className="flex max-w-md cursor-pointer items-start gap-3 text-sm text-muted">
          <input
            type="checkbox"
            checked={Boolean(flow.agreedPrivacy)}
            onChange={(e) => setFlow({ agreedPrivacy: e.target.checked })}
            className="mt-[3px] h-4 w-4 shrink-0 accent-[var(--accent)]"
          />
          <span className="text-center leading-relaxed">
            <span className="text-pretty">{t("flow.dialog.privacyCheckboxLabel")} </span>
            <Link
              href={privacyHref}
              className="font-semibold text-accent underline decoration-accent/35 underline-offset-4 transition hover:decoration-accent/60"
              onClick={(e) => e.stopPropagation()}
            >
              {t("flow.dialog.privacyLink")}
            </Link>
          </span>
        </label>
      </div>
    </div>
  );
}
