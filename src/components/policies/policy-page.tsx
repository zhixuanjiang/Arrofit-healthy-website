"use client";

import { Suspense, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Card, CardBody } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { useT } from "@/lib/i18n/use-t";
import { useAppStore } from "@/store/app-store";

/** Only allow same-origin returns to `/flow` (optionally `?ui=chat|classic|stage`). */
function sanitizeReturnTo(raw: string | null): string | null {
  if (raw == null || raw === "") return null;
  let p: string;
  try {
    p = decodeURIComponent(raw.trim());
  } catch {
    return null;
  }
  if (!p.startsWith("/") || p.startsWith("//")) return null;
  if (p.includes("://")) return null;
  if (p === "/flow") return p;
  if (p.startsWith("/flow?")) {
    try {
      const u = new URL(p, "https://example.internal");
      const ui = u.searchParams.get("ui");
      if (ui === "chat" || ui === "classic" || ui === "stage") {
        return `/flow?ui=${ui}`;
      }
      return "/flow";
    } catch {
      return "/flow";
    }
  }
  return null;
}

function PolicyPageInner({ kind }: { kind: "privacy" | "terms" | "refund" }) {
  const t = useT();
  const locale = useAppStore((s) => s.locale);
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnTo = useMemo(
    () => sanitizeReturnTo(searchParams.get("returnTo")),
    [searchParams],
  );

  const title =
    kind === "privacy"
      ? t("policy.privacy.title")
      : kind === "terms"
        ? t("policy.terms.title")
        : t("policy.refund.title");

  const content = getContent(kind, locale);

  return (
    <Container className="py-10 sm:py-14">
      <div className="mx-auto mb-6 flex max-w-3xl items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => {
            if (returnTo) {
              router.push(returnTo);
              return;
            }
            if (typeof window !== "undefined" && window.history.length > 1) {
              router.back();
            } else {
              router.push("/help");
            }
          }}
          className="rounded-full px-4 py-2 text-sm font-medium text-muted transition hover:bg-surface-2/70 hover:text-foreground"
        >
          ←{" "}
          {returnTo
            ? locale === "zh"
              ? "返回问卷"
              : "Back to questionnaire"
            : locale === "zh"
              ? "返回"
              : "Back"}
        </button>
      </div>

      <Card className="mx-auto max-w-3xl">
        <CardBody className="space-y-6">
          <header className="space-y-4 pt-2">
            <h1 className="mt-[0.5em] text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              {title}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
              <span className="rounded-full bg-surface-2 px-3 py-1">
                {locale === "zh" ? "演示政策页" : "Demo policy page"}
              </span>
              <span className="rounded-full bg-surface-2 px-3 py-1">
                {locale === "zh" ? "最近更新：2026-04-30" : "Last updated: 2026‑04‑30"}
              </span>
            </div>
            <p className="text-sm leading-relaxed text-muted">
              {locale === "zh"
                ? "用于展示政策页结构与排版。正式产品应提供完整的法律文本与合规说明。"
                : "A layout preview for policy pages. A production product should include full legal text and compliance details."}
            </p>
          </header>

          <article className="space-y-6">
            {content.map((sec) => (
              <section key={sec.title} className="space-y-2">
                <h2 className="text-sm font-semibold tracking-tight text-foreground">
                  {sec.title}
                </h2>
                <div className="space-y-2 text-sm leading-relaxed text-muted">
                  {sec.body.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              </section>
            ))}
          </article>

          <div className="flex items-center justify-end border-t border-border/60 pt-6">
            <div
              className="text-lg font-semibold text-muted"
              style={{ fontFamily: "var(--font-hero-hand)" }}
            >
              - Aurofit Team
            </div>
          </div>
        </CardBody>
      </Card>
    </Container>
  );
}

export function PolicyPage({ kind }: { kind: "privacy" | "terms" | "refund" }) {
  return (
    <Suspense
      fallback={
        <Container className="py-10 sm:py-14">
          <div className="mx-auto max-w-3xl text-sm text-muted">Loading…</div>
        </Container>
      }
    >
      <PolicyPageInner kind={kind} />
    </Suspense>
  );
}

type PolicySection = { title: string; body: string[] };

export function getContent(
  kind: "privacy" | "terms" | "refund",
  locale: "zh" | "en",
): ReadonlyArray<PolicySection> {
  const zh = {
    privacy: [
      {
        title: "概览",
        body: [
          "我们尊重你的隐私。本 demo 不会将你的健身数据上传到服务器。",
          "你输入的数据仅用于在本地生成展示用的分析报告。",
        ],
      },
      {
        title: "本地存储",
        body: [
          "你的填写信息会保存在浏览器本地（localStorage），用于刷新后恢复步骤与语言选择。",
          "你可以随时清除浏览器站点数据，以移除本地保存的信息。",
        ],
      },
      {
        title: "正式产品通常会说明什么",
        body: [
          "若未来接入真实服务，通常会明确：收集哪些数据、用途、保存期限、第三方处理方（如支付平台）、以及如何请求删除。",
        ],
      },
    ],
    terms: [
      {
        title: "演示用途",
        body: [
          "本页面仅为演示用途，展示产品漏斗与政策页结构。",
          "你对本 demo 的使用不构成任何正式服务合同。",
        ],
      },
      {
        title: "免责声明",
        body: [
          "我们不对 demo 的分析结果准确性作任何保证。",
          "演示内容不应被视作医疗/健康建议。",
        ],
      },
      {
        title: "正式条款通常包含",
        body: ["服务范围、订阅规则、责任限制、争议解决、联系渠道等。"],
      },
    ],
    refund: [
      {
        title: "演示说明",
        body: ["本 demo 不会产生真实扣费，因此不存在实际退款流程。"],
      },
      {
        title: "真实订阅产品常见规则",
        body: [
          "月/年订阅通常会自动续费，用户可在账户设置或应用商店中取消。",
          "若发生误购或计费异常，通常需提供订单凭证并在规定时间内提交申请。",
        ],
      },
    ],
  };

  const en = {
    privacy: [
      {
        title: "Overview",
        body: [
          "We respect your privacy. This demo does not upload your fitness data to a server.",
          "Your inputs are only used to generate an on-device preview report.",
        ],
      },
      {
        title: "Local storage",
        body: [
          "Your inputs are stored locally in your browser (localStorage) to restore progress and language after refresh.",
          "You can clear site data in your browser at any time to remove locally stored information.",
        ],
      },
      {
        title: "What a real policy typically discloses",
        body: [
          "A production service would disclose what data is collected, why it’s processed, retention periods, third parties (e.g. payments), and how to request deletion.",
        ],
      },
    ],
    terms: [
      {
        title: "Demo purpose",
        body: [
          "This page is for demo purposes only to showcase a product funnel and policy layout.",
          "Using this demo does not create a formal service agreement.",
        ],
      },
      {
        title: "Disclaimer",
        body: [
          "We do not guarantee the accuracy of any analysis produced by the demo.",
          "Nothing in the demo should be considered medical advice.",
        ],
      },
      {
        title: "A production service usually includes",
        body: [
          "Scope of service, subscription rules, limitation of liability, dispute resolution, and contact methods.",
        ],
      },
    ],
    refund: [
      {
        title: "Demo note",
        body: ["This demo does not process real payments, so refunds do not apply."],
      },
      {
        title: "Common subscription rules",
        body: [
          "Monthly/yearly plans typically auto‑renew and can be cancelled in account settings or app store billing.",
          "Billing issues generally require proof of purchase and a request submitted within a defined timeframe.",
        ],
      },
    ],
  };

  return (locale === "zh" ? zh : en)[kind];
}

