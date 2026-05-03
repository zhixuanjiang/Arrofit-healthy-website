"use client";

import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { useT } from "@/lib/i18n/use-t";
import { useAppStore } from "@/store/app-store";

export function TopNav() {
  const t = useT();
  const locale = useAppStore((s) => s.locale);
  const setLocale = useAppStore((s) => s.setLocale);

  return (
    <div className="sticky top-0 z-30 border-b border-border/70 bg-background/70 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-3 sm:px-8">
        <BrandLogo />
        <div className="flex items-center gap-2">
          <Link
            href="/help"
            className="inline-flex rounded-full px-3 py-2 text-sm font-medium text-muted transition hover:bg-surface-2/70 hover:text-foreground sm:px-4"
            aria-label={t("nav.help")}
          >
            {t("nav.help")}
          </Link>
          <div className="flex items-center gap-1 rounded-full border border-border bg-surface px-1 py-1 shadow-[var(--shadow-sm)]">
            <button
              type="button"
              onClick={() => setLocale("en")}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                locale === "en"
                  ? "bg-surface-2 text-foreground"
                  : "text-muted hover:text-foreground"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLocale("zh")}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                locale === "zh"
                  ? "bg-surface-2 text-foreground"
                  : "text-muted hover:text-foreground"
              }`}
            >
              中文
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

