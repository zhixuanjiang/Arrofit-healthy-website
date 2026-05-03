"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";
import { cn } from "@/lib/cn";
import { useT } from "@/lib/i18n/use-t";

const ease = [0.22, 1, 0.36, 1] as const;

type CardDef = {
  key: string;
  value: string;
  label: string;
  hint: string;
  className: string;
  valueClassName?: string;
  base: { x: number; y: number; rotate: number; z: number };
};

type TrustNumberPreset = "mono" | "serif" | "sans" | "display" | "condensed";

function numberPresetClass(preset: TrustNumberPreset) {
  const base = "text-[52px] font-extrabold leading-none tabular-nums sm:text-[64px]";
  if (preset === "mono") return `font-mono tracking-[-0.04em] ${base}`;
  if (preset === "serif")
    return `font-[ui-serif,Georgia,serif] tracking-[-0.03em] ${base}`;
  if (preset === "sans")
    return `font-sans tracking-[-0.035em] ${base}`;
  if (preset === "condensed")
    return `font-sans tracking-[-0.06em] ${base}`;
  // display
  return `font-[ui-serif,Palatino,Georgia,serif] italic tracking-[-0.02em] ${base}`;
}

export function TrustData({
  className,
  numberPreset = "display",
  showHeader = true,
}: {
  className?: string;
  numberPreset?: TrustNumberPreset;
  showHeader?: boolean;
}) {
  const t = useT();

  const cards = useMemo<CardDef[]>(
    () => [
      {
        key: "privacy",
        value: t("trust.card.privacy.value"),
        label: t("trust.card.privacy.label"),
        hint: t("trust.card.privacy.hint"),
        className: "col-span-6",
        valueClassName: "text-accent",
        base: { x: 6, y: 18, rotate: -2.4, z: 4 },
      },
      {
        key: "speed",
        value: t("trust.card.speed.value"),
        label: t("trust.card.speed.label"),
        hint: t("trust.card.speed.hint"),
        className: "col-span-6",
        valueClassName: "text-accent",
        base: { x: -14, y: -10, rotate: 2.6, z: 5 },
      },
      {
        key: "language",
        value: t("trust.card.language.value"),
        label: t("trust.card.language.label"),
        hint: t("trust.card.language.hint"),
        className: "col-span-6",
        valueClassName: "text-accent",
        base: { x: -20, y: 24, rotate: 1.8, z: 2 },
      },
      {
        key: "entry",
        value: t("trust.card.entry.value"),
        label: t("trust.card.entry.label"),
        hint: t("trust.card.entry.hint"),
        className: "col-span-6",
        valueClassName: "text-accent",
        base: { x: -6, y: 34, rotate: -1.6, z: 1 },
      },
    ],
    [t],
  );

  return (
    <section className={cn("mx-auto mt-14 max-w-6xl sm:mt-16", className)}>
      {/* Header: separate layout flow from cards */}
      {showHeader ? (
        <div className="text-center lg:text-left">
          <h2 className="text-xs font-semibold uppercase tracking-[0.28em] text-muted">
            {t("trust.title")}
          </h2>
          <p className="mt-2 max-w-xl text-sm text-muted lg:mx-0 lg:max-w-none">
            {t("trust.subtitle")}
          </p>
        </div>
      ) : null}

      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-80px" }}
        variants={{
          hidden: { opacity: 0 },
          show: { opacity: 1, transition: { staggerChildren: 0.12 } },
        }}
        className={cn("grid grid-cols-12 gap-3 sm:gap-3 md:gap-2", showHeader && "mt-10")}
      >
        {cards.map((c) => (
          <motion.div
            key={c.key}
            variants={{
              hidden: { opacity: 0, y: 18, filter: "blur(2px)" },
              show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.55, ease } },
            }}
            className={cn("relative", c.className)}
            style={{ zIndex: c.base.z }}
          >
            <motion.div
              initial={{ x: c.base.x, y: c.base.y, rotate: c.base.rotate }}
              whileHover={{
                x: 0,
                y: 0,
                rotate: 0,
                scale: 1.02,
                boxShadow: "0 18px 44px rgba(30,26,22,0.14)",
              }}
              transition={{ type: "spring", stiffness: 260, damping: 22 }}
              className={cn(
                "group rounded-[28px] border border-border/60 bg-surface/70 p-6 shadow-soft backdrop-blur-md",
                "supports-[backdrop-filter]:bg-surface/45",
              )}
              style={{
                boxShadow: "0 12px 30px rgba(30,26,22,0.08)",
              }}
            >
              <div
                className={cn(
                  numberPresetClass(numberPreset),
                  c.valueClassName ?? "text-accent",
                )}
              >
                {c.value}
              </div>
              <div className="mt-3 text-sm font-medium text-foreground">
                {c.label}
              </div>
              <div className="mt-1 text-xs leading-relaxed text-muted">
                {c.hint}
              </div>
            </motion.div>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}

