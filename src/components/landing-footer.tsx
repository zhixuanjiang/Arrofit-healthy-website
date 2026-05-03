"use client";

import Link from "next/link";
import { Container } from "@/components/ui/container";
import { useT } from "@/lib/i18n/use-t";
import { useAppStore } from "@/store/app-store";

/**
 * Footer layout inspired by shopping-website `index.html`:
 * dark band, multi-column grid, connect links, bottom copyright strip.
 */
export function LandingFooter() {
  const t = useT();
  const locale = useAppStore((s) => s.locale);
  const telHref =
    locale === "zh" ? "tel:+8640000002026" : "tel:+15550102026";

  return (
    <footer className="border-t border-border/80 bg-[#1a1612] text-stone-200">
      <Container className="py-12 sm:py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-5">
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-stone-400">
              {t("landing.footer.blurb")}
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-sm font-semibold tracking-wide text-stone-100">
              {t("landing.footer.explore")}
            </h3>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <Link
                  href="/flow"
                  className="text-stone-400 transition hover:text-stone-100"
                >
                  {t("landing.footer.flowLink")}
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-sm font-semibold tracking-wide text-stone-100">
              {t("landing.footer.connect")}
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-stone-400">
              <li>
                <a
                  href={`mailto:${t("landing.footer.email")}`}
                  className="transition hover:text-stone-100"
                >
                  {t("landing.footer.email")}
                </a>
              </li>
              <li>
                <a href={telHref} className="transition hover:text-stone-100">
                  {t("landing.footer.phone")}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-stone-800 pt-8 text-center text-xs text-stone-500">
          <p>{t("landing.footer.copyright")}</p>
        </div>
      </Container>
    </footer>
  );
}
