"use client";

import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { LandingFooter } from "@/components/landing-footer";
import { LandingReviews } from "@/components/landing-reviews";
import { HeroTilt } from "@/components/hero-tilt";
import { Magnetic } from "@/components/magnetic";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { LandingHeroMotion } from "@/components/landing-hero-motion";
import { LandingUseCases } from "@/components/landing-usecases";
import {
  LandingHeroTitle,
  splitHeroTitle,
} from "@/components/landing-hero-title";
import { TrustData } from "@/components/trust-data";
import { useT } from "@/lib/i18n/use-t";
import { useAppStore } from "@/store/app-store";

const ease = [0.22, 1, 0.36, 1] as const;

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.09, delayChildren: 0.06 },
  },
};

const item = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease },
  },
};

export function Landing() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const t = useT();
  const locale = useAppStore((s) => s.locale);
  const title = splitHeroTitle(t("landing.title"));

  return (
    <div className="relative overflow-hidden">
      <section className="relative z-10 min-h-[calc(100dvh-56px)]">
        <LandingHeroMotion />

        <div className="relative flex min-h-[inherit] w-full min-w-0 flex-col">
          {/* Wider than viewport on sm+ only — extends tilt bounds; on narrow screens full width avoids horizontal overflow */}
          <div className="relative left-1/2 flex min-h-[inherit] w-full min-w-0 -translate-x-1/2 lg:w-[calc(100%+112px)]">
            <HeroTilt className="flex w-full min-w-0 flex-1 flex-col">
              <div className="mx-auto flex w-full min-w-0 max-w-6xl flex-1 flex-col justify-center px-4 sm:px-6">
                <div className="mx-auto w-full min-w-0 max-w-3xl text-center">
                  <motion.div variants={container} initial="hidden" animate="show">
                    <motion.p
                      variants={item}
                      className="text-[12px] font-semibold uppercase tracking-[0.28em] text-muted"
                    >
                      {t("landing.kicker")}
                    </motion.p>

                    <motion.div variants={item} className="min-w-0">
                      <LandingHeroTitle
                        lead={title.lead}
                        focus={title.focus}
                        locale={locale}
                      />
                    </motion.div>

                    <motion.p
                      variants={item}
                      className="mx-auto mt-6 max-w-2xl text-pretty break-words text-lg leading-relaxed text-muted sm:text-xl"
                    >
                      {t("landing.subtitle")}
                    </motion.p>

                    <motion.div variants={item}>
                      <LandingUseCases />
                    </motion.div>

                    <motion.div variants={item} className="mt-10 flex justify-center">
                      <div className="relative inline-flex items-center justify-center">
                        <Magnetic strength={0.12}>
                          <motion.span whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                            <Button
                              ripple
                              className="min-w-[220px] px-8 shadow-[var(--shadow)]"
                              onClick={() => router.push("/flow?start=1")}
                            >
                              {t("landing.cta")}
                            </Button>
                          </motion.span>
                        </Magnetic>
                      </div>
                    </motion.div>
                  </motion.div>
                </div>
              </div>
            </HeroTilt>
          </div>
        </div>
      </section>

      <Container className="relative z-10 pb-16 pt-6 sm:pb-20 sm:pt-8">
        <TrustData />

        <LandingReviews key={locale} />
      </Container>

      <LandingFooter />
    </div>
  );
}
