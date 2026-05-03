"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import type { Locale } from "@/store/app-store";

export type StageHeroNode =
  | "gender"
  | "goal"
  | "units"
  | "age"
  | "height"
  | "weight"
  | "target"
  | "frequency"
  | "privacy";

/**
 * Bundled JPEGs under `/public/flow-hero` (sourced from Unsplash, same photos as below URLs).
 * If a file is missing in deployment, `onError` shows a gradient fallback.
 * Unsplash license: https://unsplash.com/license
 */
const IMAGES: Record<
  StageHeroNode,
  { src: string; altZh: string; altEn: string }
> = {
  gender: {
    src: "/flow-hero/gender.jpg",
    altZh: "瑜伽垫与运动空间，象征身体基础",
    altEn: "Yoga mats in a calm studio, representing your baseline",
  },
  goal: {
    src: "/flow-hero/goal.jpg",
    altZh: "骑行与户外训练，象征目标与方向",
    altEn: "Cyclists in motion, representing direction and goals",
  },
  units: {
    src: "/flow-hero/units.jpg",
    altZh: "向上伸展的训练姿态，象征测量与数据",
    altEn: "Athlete reaching upward, representing measurement",
  },
  age: {
    src: "/flow-hero/age.jpg",
    altZh: "团体课程中的活力瞬间",
    altEn: "Energetic group class moment",
  },
  height: {
    src: "/flow-hero/height.jpg",
    altZh: "伸展与体态，象征身高与比例",
    altEn: "Stretching and posture, suggesting height and proportion",
  },
  weight: {
    src: "/flow-hero/weight.jpg",
    altZh: "壶铃与力量训练细节",
    altEn: "Kettlebells and strength training detail",
  },
  target: {
    src: "/flow-hero/target.jpg",
    altZh: "跑步与节奏，象征目标体重与路径",
    altEn: "Running rhythm, suggesting target pace and path",
  },
  frequency: {
    src: "/flow-hero/frequency.jpg",
    altZh: "户外徒步与坚持的节奏感",
    altEn: "Outdoor hiking, evoking steady weekly rhythm",
  },
  privacy: {
    src: "/flow-hero/privacy.jpg",
    altZh: "设备与隐私安全的使用场景",
    altEn: "Device in hand, suggesting secure and private data use",
  },
};

export function StageHeroImage({
  node,
  locale,
  className,
  /** Short band to save vertical space; page may still scroll on small screens. */
  compact = false,
}: {
  node: StageHeroNode;
  locale: Locale;
  className?: string;
  compact?: boolean;
}) {
  const reduce = useReducedMotion();
  const { src, altZh, altEn } = IMAGES[node];
  const alt = locale === "zh" ? altZh : altEn;
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [node]);

  return (
    <div className={cn("relative mx-auto w-full", compact ? "max-w-lg" : "max-w-2xl", className)}>
      <div
        className={cn(
          "relative w-full overflow-hidden",
          compact
            ? "h-[min(14dvh,104px)] rounded-xl sm:h-[min(16dvh,128px)] sm:rounded-2xl"
            : "aspect-[16/10] rounded-2xl",
          "ring-1 ring-white/60 shadow-[0_20px_50px_-20px_rgba(30,26,22,0.2)]",
          "dark:ring-white/10 dark:shadow-[0_24px_56px_-16px_rgba(0,0,0,0.45)]",
        )}
      >
        <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-background/35 via-transparent to-white/10 dark:from-background/50 dark:to-white/[0.04]" />
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={node}
            className="absolute inset-0"
            initial={reduce ? false : { opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduce ? undefined : { opacity: 0, scale: 0.985 }}
            transition={{ duration: reduce ? 0.01 : 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            {imgFailed ? (
              <div
                className="absolute inset-0 bg-gradient-to-br from-accent/25 via-surface-2/50 to-accent-2/20"
                aria-hidden
              />
            ) : (
              <Image
                src={src}
                alt={alt}
                fill
                sizes="(max-width: 768px) calc(100vw - 3rem), 42rem"
                className="object-cover"
                priority={false}
                onError={() => setImgFailed(true)}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
