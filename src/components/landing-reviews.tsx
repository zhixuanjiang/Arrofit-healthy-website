"use client";

/* eslint-disable @next/next/no-img-element */

import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { Card, CardBody } from "@/components/ui/card";
import { useT } from "@/lib/i18n/use-t";
import type { MessageKey } from "@/lib/i18n/messages";
import { useAppStore } from "@/store/app-store";
const ease = [0.22, 1, 0.36, 1] as const;

const ROTATE_MS = 5200;

type ReviewDef = {
  rating: number;
  initials: string;
  avatarUrl: string;
  avatarClass: string;
  /** Decorative “photo” texture inside frame */
  photoClass: string;
  nameKey: MessageKey;
  roleKey: MessageKey;
  quoteKey: MessageKey;
};

const REVIEWS: ReviewDef[] = [
  {
    rating: 5,
    initials: "SM",
    avatarUrl: "/avatars/review-1.jpg",
    avatarClass: "from-[#e6c9a8] to-[#b8895f]",
    photoClass:
      "bg-[radial-gradient(ellipse_at_30%_20%,rgba(255,255,255,0.35),transparent_55%),linear-gradient(145deg,#d4a574,#8b5a2b)]",
    nameKey: "landing.reviews.r1.name",
    roleKey: "landing.reviews.r1.role",
    quoteKey: "landing.reviews.r1.quote",
  },
  {
    rating: 5,
    initials: "JL",
    avatarUrl: "/avatars/review-2.jpg",
    avatarClass: "from-[#c4d4e8] to-[#6b7c99]",
    photoClass:
      "bg-[radial-gradient(circle_at_70%_30%,rgba(255,255,255,0.25),transparent_50%),linear-gradient(160deg,#9aabbf,#4a5568)]",
    nameKey: "landing.reviews.r2.name",
    roleKey: "landing.reviews.r2.role",
    quoteKey: "landing.reviews.r2.quote",
  },
  {
    rating: 5,
    initials: "ER",
    avatarUrl: "/avatars/review-3.jpg",
    avatarClass: "from-[#f0d4c4] to-[#c9957d]",
    photoClass:
      "bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,255,255,0.4),transparent_55%),linear-gradient(135deg,#e8b89a,#a66b4b)]",
    nameKey: "landing.reviews.r3.name",
    roleKey: "landing.reviews.r3.role",
    quoteKey: "landing.reviews.r3.quote",
  },
  {
    rating: 4,
    initials: "DK",
    avatarUrl: "/avatars/review-4.jpg",
    avatarClass: "from-[#d8e4dc] to-[#7a9a82]",
    photoClass:
      "bg-[radial-gradient(circle_at_20%_80%,rgba(255,255,255,0.2),transparent_45%),linear-gradient(135deg,#a8c4b0,#4f6d55)]",
    nameKey: "landing.reviews.r4.name",
    roleKey: "landing.reviews.r4.role",
    quoteKey: "landing.reviews.r4.quote",
  },
];

function tokenizeForTyping(text: string, locale: "zh" | "en") {
  if (!text) return [];
  if (locale === "zh") return Array.from(text);
  // Keep whitespace tokens so words don't collapse.
  return text.split(/(\s+)/).filter((t) => t.length > 0);
}

function TypewriterText({
  text,
  locale,
  playing,
  className,
}: {
  text: string;
  locale: "zh" | "en";
  playing: boolean;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const tokens = useMemo(() => tokenizeForTyping(text, locale), [text, locale]);
  const [count, setCount] = useState(reduce ? tokens.length : 0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      if (reduce) setCount(tokens.length);
      else setCount(playing ? 0 : tokens.length);
    });
    return () => window.cancelAnimationFrame(id);
  }, [playing, reduce, tokens.length]);

  useEffect(() => {
    if (reduce) return;
    if (!playing) return;

    if (timerRef.current) window.clearInterval(timerRef.current);
    const ms = locale === "zh" ? 20 : 26;
    timerRef.current = window.setInterval(() => {
      setCount((c) => {
        const next = Math.min(tokens.length, c + 1);
        if (next >= tokens.length && timerRef.current) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        return next;
      });
    }, ms);

    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      timerRef.current = null;
    };
  }, [playing, reduce, tokens.length, locale]);

  return (
    <span className={className}>
      {tokens.slice(0, count).join("")}
      {!reduce && playing && count < tokens.length ? (
        <span className="inline-block w-[0.5ch] opacity-60">▍</span>
      ) : null}
    </span>
  );
}

export function LandingReviews() {
  const t = useT();
  const locale = useAppStore((s) => s.locale);
  const sectionRef = useRef<HTMLElement | null>(null);
  const inView = useInView(sectionRef, { amount: 0.35, once: false });
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [failedUrls, setFailedUrls] = useState<string[]>([]);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % REVIEWS.length);
    }, ROTATE_MS);
    return () => window.clearInterval(id);
  }, [paused]);

  const active = REVIEWS[index];

  const imgOk = !failedUrls.includes(active.avatarUrl);
  const playTyping = inView && !paused;

  return (
    <section
      ref={sectionRef}
      className="mx-auto mt-20 max-w-5xl lg:mt-28"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.55, ease }}
        className="text-center lg:text-left"
      >
        <h2 className="text-xs font-semibold uppercase tracking-[0.28em] text-muted">
          {t("landing.reviews.title")}
        </h2>
        <p className="mt-2 max-w-xl text-sm text-muted lg:mx-0 lg:max-w-none">
          {t("landing.reviews.subtitle")}
        </p>
      </motion.div>

      <div className="relative mt-10">
        <Card className="overflow-hidden border-border/80 bg-surface/80 shadow-[var(--shadow)] backdrop-blur-sm">
          <CardBody className="py-8 sm:py-10 sm:pl-14 sm:pr-14">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={index}
                initial={{ opacity: 0, x: 28 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -22 }}
                transition={{ duration: 0.35, ease }}
                className="flex flex-col gap-8 sm:flex-row sm:items-stretch sm:gap-10"
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.08}
                onDragStart={() => setPaused(true)}
                onDragEnd={(_, info) => {
                  const swipe = info.offset.x + info.velocity.x * 0.22;
                  if (swipe < -80) setIndex((i) => (i + 1) % REVIEWS.length);
                  else if (swipe > 80)
                    setIndex((i) => (i - 1 + REVIEWS.length) % REVIEWS.length);
                }}
              >
                <div className="mx-auto shrink-0 sm:mx-0">
                  <div
                    className={`relative h-[7.5rem] w-[7.5rem] overflow-hidden rounded-2xl border border-border/80 shadow-[var(--shadow-sm)] sm:h-36 sm:w-36 ${active.photoClass}`}
                  >
                    {imgOk && (
                      <img
                        src={active.avatarUrl}
                        alt=""
                        className="absolute inset-0 h-full w-full object-cover"
                        loading="lazy"
                        onError={() => {
                          setFailedUrls((prev) =>
                            prev.includes(active.avatarUrl)
                              ? prev
                              : [...prev, active.avatarUrl],
                          );
                        }}
                      />
                    )}
                    <div
                      className={`absolute inset-0 bg-gradient-to-br ${active.avatarClass}`}
                      style={{ opacity: imgOk ? 0.24 : 0.9 }}
                    />
                    {!imgOk && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-xl font-semibold tracking-tight text-white drop-shadow-sm sm:text-2xl">
                          {active.initials}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="min-w-0 flex-1 text-center sm:text-left">
                  <StarRow rating={active.rating} />
                  <blockquote className="mt-4 text-pretty text-base font-medium leading-relaxed text-foreground sm:text-lg">
                    “
                    <TypewriterText
                      text={t(active.quoteKey)}
                      locale={locale}
                      playing={playTyping}
                    />
                    ”
                  </blockquote>
                  <footer className="mt-6 border-t border-border/60 pt-4">
                    <div className="text-sm font-semibold text-foreground">
                      {t(active.nameKey)}
                    </div>
                    <div className="mt-0.5 text-xs text-muted">{t(active.roleKey)}</div>
                  </footer>
                </div>
              </motion.div>
            </AnimatePresence>
          </CardBody>
        </Card>

        <div className="mt-5 flex justify-center gap-2">
          {REVIEWS.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIndex(i)}
              className={`h-2 rounded-full transition-all ${
                i === index ? "w-7 bg-accent" : "w-2 bg-border hover:bg-muted"
              }`}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function StarRow({ rating }: { rating: number }) {
  return (
    <div
      className="flex justify-center gap-0.5 sm:justify-start"
      aria-label={`${rating} out of 5 stars`}
    >
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} filled={i < rating} />
      ))}
    </div>
  );
}

function Star({ filled }: { filled: boolean }) {
  return (
    <svg
      viewBox="0 0 20 20"
      className={`h-5 w-5 ${filled ? "text-amber-500" : "text-border"}`}
      fill="currentColor"
      aria-hidden
    >
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
  );
}
