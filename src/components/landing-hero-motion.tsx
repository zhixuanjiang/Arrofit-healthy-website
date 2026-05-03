"use client";

import { motion, useScroll, useTransform } from "framer-motion";

const ease = [0.22, 1, 0.36, 1] as const;

export function LandingHeroMotion() {
  const { scrollY } = useScroll();
  const parallaxY1 = useTransform(scrollY, [0, 600], [0, 72]);
  const parallaxY2 = useTransform(scrollY, [0, 600], [0, -48]);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Soft gradient wash */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(180,122,75,0.18),transparent_55%)]" />

      {/* Large slow orbs */}
      <motion.div
        className="absolute -left-[20%] top-[8%] h-[min(520px,55vw)] w-[min(520px,55vw)]"
        style={{ y: parallaxY1 }}
      >
        <motion.div
          className="h-full w-full rounded-full bg-accent/[0.07] blur-3xl"
          animate={{ x: [0, 28, 0], y: [0, 18, 0], scale: [1, 1.06, 1] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.div>
      <motion.div
        className="absolute -right-[18%] bottom-[5%] h-[min(480px,50vw)] w-[min(480px,50vw)]"
        style={{ y: parallaxY2 }}
      >
        <motion.div
          className="h-full w-full rounded-full bg-accent-2/[0.08] blur-3xl"
          animate={{ x: [0, -22, 0], y: [0, -14, 0], scale: [1, 1.05, 1] }}
          transition={{ duration: 22, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        />
      </motion.div>

      {/* Floating rings — desktop only for calm mobile */}
      <motion.div
        className="absolute left-[6%] top-[22%] hidden h-40 w-40 rounded-full border border-accent/15 md:block"
        initial={{ opacity: 0, rotate: -8 }}
        animate={{ opacity: 1, rotate: 360 }}
        transition={{ opacity: { duration: 0.8, ease }, rotate: { duration: 48, repeat: Infinity, ease: "linear" } }}
      />
      <motion.div
        className="absolute right-[8%] top-[30%] hidden h-24 w-24 rounded-full border border-foreground/[0.06] md:block"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, y: [0, -10, 0] }}
        transition={{
          opacity: { duration: 0.8, delay: 0.15, ease },
          y: { duration: 7, repeat: Infinity, ease: "easeInOut" },
        }}
      />

      {/* Arc stroke */}
      <svg
        className="absolute -right-[5%] top-[12%] hidden h-[min(340px,40vw)] w-[min(340px,40vw)] text-accent/20 lg:block"
        viewBox="0 0 200 200"
        fill="none"
        aria-hidden
      >
        <motion.path
          d="M 20 160 Q 100 20 180 100"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 2.2, ease }}
        />
      </svg>

      {/* Scattered dots */}
      {[...Array(12)].map((_, i) => (
        <motion.span
          key={i}
          className="absolute h-1 w-1 rounded-full bg-accent-2/35"
          style={{
            left: `${8 + (i * 7) % 84}%`,
            top: `${12 + (i * 11) % 76}%`,
          }}
          animate={{ opacity: [0.2, 0.85, 0.2], scale: [1, 1.4, 1] }}
          transition={{
            duration: 3 + (i % 4),
            repeat: Infinity,
            delay: i * 0.12,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* Grain overlay */}
      <div
        className="absolute inset-0 opacity-[0.35] mix-blend-multiply dark:opacity-[0.12] dark:mix-blend-overlay"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.05'/%3E%3C/svg%3E")`,
        }}
      />
    </div>
  );
}
