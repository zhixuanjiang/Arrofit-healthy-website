"use client";

import { motion } from "framer-motion";
import { useT } from "@/lib/i18n/use-t";
import { useAppStore } from "@/store/app-store";

export function Step1Basics() {
  const t = useT();
  const flow = useAppStore((s) => s.flow);
  const setFlow = useAppStore((s) => s.setFlow);

  return (
    <div className="space-y-8">
      <Section title={t("step1.gender")} hint={t("step1.gender.hint")}>
        <OptionGrid>
          <Choice
            active={flow.gender === "male"}
            onClick={() => setFlow({ gender: "male" })}
            label={t("step1.gender.male")}
          />
          <Choice
            active={flow.gender === "female"}
            onClick={() => setFlow({ gender: "female" })}
            label={t("step1.gender.female")}
          />
        </OptionGrid>
      </Section>

      <Section title={t("step1.goal")} hint={t("step1.goal.hint")}>
        <OptionGrid>
          <Choice
            active={flow.goal === "lose"}
            onClick={() => setFlow({ goal: "lose" })}
            label={t("step1.goal.lose")}
          />
          <Choice
            active={flow.goal === "gain"}
            onClick={() => setFlow({ goal: "gain" })}
            label={t("step1.goal.gain")}
          />
          <Choice
            active={flow.goal === "tone"}
            onClick={() => setFlow({ goal: "tone" })}
            label={t("step1.goal.tone")}
          />
        </OptionGrid>
      </Section>
    </div>
  );
}

function Section({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <div className="text-sm font-semibold text-foreground">{title}</div>
        {hint ? <div className="text-xs text-muted">{hint}</div> : null}
      </div>
      {children}
    </div>
  );
}

function OptionGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{children}</div>;
}

function Choice({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.99 }}
      className={`relative overflow-hidden rounded-2xl border px-4 py-4 text-left shadow-[var(--shadow-sm)] transition ${
        active
          ? "border-accent/40 bg-surface"
          : "border-border bg-surface hover:bg-surface-2/50"
      }`}
    >
      {active && (
        <motion.span
          layoutId="choice-ring"
          className="pointer-events-none absolute inset-0 rounded-2xl ring-2 ring-accent/25"
          transition={{ type: "spring" as const, stiffness: 400, damping: 30 }}
        />
      )}
      <div className="relative z-10 text-sm font-semibold text-foreground">{label}</div>
    </motion.button>
  );
}

