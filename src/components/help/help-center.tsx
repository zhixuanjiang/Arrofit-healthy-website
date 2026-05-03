"use client";

import Link from "next/link";
import { Card, CardBody } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { Input } from "@/components/ui/input";
import { useT } from "@/lib/i18n/use-t";
import { useAppStore } from "@/store/app-store";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";

type FaqItem = {
  id: string;
  q: { en: string; zh: string };
  a: { en: string; zh: string };
  tag: "faq" | "billing" | "data";
};

const FAQS: FaqItem[] = [
  {
    id: "units",
    tag: "data",
    q: { en: "How do units work?", zh: "公制/英制怎么切换？" },
    a: {
      en: "You can enter metric or imperial. Internally we normalize values so analysis stays consistent.",
      zh: "输入支持公制或英制；内部会统一换算与归一化，保证分析一致。",
    },
  },
  {
    id: "privacy",
    tag: "data",
    q: { en: "Is my data uploaded?", zh: "我的数据会上传吗？" },
    a: {
      en: "This demo does not upload data. It stores progress locally in your browser (localStorage).",
      zh: "本 demo 不会上传数据，进度保存在浏览器本地（localStorage）。",
    },
  },
  {
    id: "cancel",
    tag: "billing",
    q: { en: "Can I cancel anytime?", zh: "可以随时取消吗？" },
    a: {
      en: "Yes. This is a demo; the flow ends after the pricing step.",
      zh: "可以。本项目为 demo，订阅步骤后即结束展示。",
    },
  },
  {
    id: "accuracy",
    tag: "faq",
    q: { en: "Is this medical advice?", zh: "这是医疗建议吗？" },
    a: {
      en: "No. The report is a product demo and should not be considered medical advice.",
      zh: "不是。本报告为产品演示内容，不构成医疗建议。",
    },
  },
  {
    id: "edit",
    tag: "faq",
    q: { en: "Can I go back and edit my inputs?", zh: "可以返回修改已填信息吗？" },
    a: {
      en: "Yes. You can go back to previous steps, adjust values, and regenerate the report preview.",
      zh: "可以。你可以返回上一步修改数据，并重新生成报告预览。",
    },
  },
  {
    id: "refresh",
    tag: "data",
    q: { en: "Will I lose progress after refresh?", zh: "刷新页面会丢进度吗？" },
    a: {
      en: "Usually no. This demo stores progress locally in your browser so you can continue after refresh.",
      zh: "通常不会。本 demo 会把进度保存在浏览器本地，刷新后可继续。",
    },
  },
  {
    id: "inputs",
    tag: "faq",
    q: { en: "What do I need to start?", zh: "开始分析需要准备什么？" },
    a: {
      en: "Just a few basics (age, height, weight, target). The rest is a guided flow.",
      zh: "只需要几项基础信息（年龄、身高、体重、目标体重），其余按流程引导完成。",
    },
  },
  {
    id: "bmi",
    tag: "faq",
    q: { en: "What does BMI mean here?", zh: "这里的 BMI 是什么意思？" },
    a: {
      en: "BMI is shown as a simple reference indicator in the demo. It’s not a diagnosis and doesn’t fit everyone.",
      zh: "BMI 在这里作为参考指标展示。它不是诊断结论，也不适用于所有人群。",
    },
  },
  {
    id: "plans",
    tag: "billing",
    q: { en: "Is this charging me?", zh: "这里会真的收费吗？" },
    a: {
      en: "No. Pricing and subscription steps are demo-only and do not process real payments.",
      zh: "不会。价格与订阅步骤仅用于演示，不会发生真实扣费。",
    },
  },
  {
    id: "sharing",
    tag: "data",
    q: { en: "Can I export or share my report?", zh: "报告可以导出或分享吗？" },
    a: {
      en: "Not in this demo. It focuses on the flow and UI; export/sharing would be a production feature.",
      zh: "本 demo 暂不支持。它主要展示流程与 UI，导出/分享属于正式功能。",
    },
  },
];

export function HelpCenter() {
  const t = useT();
  const locale = useAppStore((s) => s.locale);
  const [q, setQ] = useState("");
  const pathname = usePathname();

  function policyLinkProps(href: string) {
    const active = pathname === href;
    return {
      href,
      "aria-current": (active ? "page" : undefined) as "page" | undefined,
      className: `block rounded-xl border px-3 py-2 text-sm transition ${
        active
          ? "border-border/70 bg-surface-2/50 text-foreground"
          : "border-border/40 hover:bg-surface-2/70"
      }`,
    };
  }

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return FAQS;
    return FAQS.filter((it) => {
      const text = `${it.q.en} ${it.q.zh} ${it.a.en} ${it.a.zh}`.toLowerCase();
      return text.includes(term);
    });
  }, [q]);

  const title = locale === "zh" ? "帮助中心" : "Help Center";
  const subtitle =
    locale === "zh"
      ? "隐私政策、常见答疑、用户须知。"
      : "Privacy policy, FAQs, and user notice.";

  return (
    <Container className="py-10 sm:py-14">
      <div className="mb-8 flex items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="text-2xl font-semibold tracking-tight text-foreground">
            {title}
          </div>
          <div className="text-sm text-muted">{subtitle}</div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/"
            className="inline-flex shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium text-muted transition hover:bg-surface-2/70 hover:text-foreground"
          >
            ← {t("flow.back")}
          </Link>
        </div>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-stretch lg:h-[min(72vh,640px)]">
        <Card className="flex flex-col p-6 lg:flex-[1.15] lg:h-full">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="text-sm font-semibold text-foreground">
              {locale === "zh" ? "搜索问题" : "Search"}
            </div>
            <div className="text-xs text-muted">
              {filtered.length}/{FAQS.length}
            </div>
          </div>
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={locale === "zh" ? "搜索…" : "Search…"}
          />

          <div className="mt-6 min-h-0 flex-1 space-y-3 overflow-auto pr-1">
            {filtered.map((it) => (
              <details
                key={it.id}
                className="rounded-2xl border border-border bg-surface-2/40 px-4 py-3 open:bg-surface"
              >
                <summary className="cursor-pointer list-none">
                  <div className="flex items-center justify-between gap-4">
                    <div className="text-sm font-semibold text-foreground">
                      {locale === "zh" ? it.q.zh : it.q.en}
                    </div>
                    <div className="rounded-full bg-surface px-3 py-1 text-[11px] font-semibold tracking-[0.18em] text-muted">
                      {it.tag === "faq"
                        ? locale === "zh"
                          ? "常见"
                          : "FAQ"
                        : it.tag === "billing"
                          ? locale === "zh"
                            ? "订阅"
                            : "Billing"
                          : locale === "zh"
                            ? "数据"
                            : "Data"}
                    </div>
                  </div>
                </summary>
                <div className="mt-2 text-sm leading-relaxed text-muted">
                  {locale === "zh" ? it.a.zh : it.a.en}
                </div>
              </details>
            ))}
          </div>
        </Card>

        <div className="space-y-6 lg:flex lg:h-full lg:flex-[0.85] lg:flex-col lg:space-y-0 lg:gap-6">
          <Card>
            <CardBody className="space-y-3 pt-6">
              <div className="text-sm font-semibold text-foreground">
                {locale === "zh" ? "隐私政策" : "Privacy policy"}
              </div>
              <div className="space-y-2 text-sm">
                <Link {...policyLinkProps("/policies/privacy")}>
                  {t("policy.privacy.title")}
                </Link>
                <Link {...policyLinkProps("/policies/terms")}>
                  {t("policy.terms.title")}
                </Link>
                <Link {...policyLinkProps("/policies/refund")}>
                  {t("policy.refund.title")}
                </Link>
              </div>
            </CardBody>
          </Card>

          <Card className="lg:flex-1 lg:min-h-0">
            <CardBody className="flex h-full flex-col gap-2 pt-6">
              <div className="text-sm font-semibold text-foreground">
                {locale === "zh" ? "用户须知" : "User notice"}
              </div>
              <div className="min-h-0 flex-1 overflow-auto pr-1 text-sm leading-relaxed text-muted">
                <div className="space-y-2">
                  {locale === "zh" ? (
                    <>
                      <p>
                        这是一个演示项目：数据仅保存在你的浏览器本地（localStorage），用于刷新后恢复流程进度与语言选择。
                      </p>
                      <p>
                        报告内容为示意展示，不构成医疗/诊断建议。任何训练与饮食调整请结合自身情况，并在必要时咨询专业人士。
                      </p>
                      <p>
                        演示流程中的“订阅/支付”仅用于 UI 展示，不会发生真实扣费。若你不希望保留演示痕迹，可清除浏览器站点数据。
                      </p>
                      <p>
                        我们建议你把这份体验当作产品原型：关注流程与信息组织，而不是把数字当作精确结论。
                      </p>
                    </>
                  ) : (
                    <>
                      <p>
                        This is a demo: your inputs are stored locally in your browser (localStorage) to restore progress and language after refresh.
                      </p>
                      <p>
                        The report is a preview and should not be considered medical advice or a diagnosis. Adjust training and nutrition based on your situation and consult a professional when needed.
                      </p>
                      <p>
                        Any “pricing/subscription” step in the flow is UI-only and does not process real payments. To remove demo traces, clear site data in your browser.
                      </p>
                      <p>
                        Treat this experience as a prototype: focus on flow and information clarity rather than taking any number as an exact conclusion.
                      </p>
                    </>
                  )}
                </div>
              </div>
            </CardBody>
          </Card>

          <Card className="lg:mt-auto">
            <CardBody className="space-y-2 pt-6">
              <div className="text-sm font-semibold text-foreground">
                {locale === "zh" ? "联系我们" : "Contact"}
              </div>
              <div className="text-sm text-muted">
                {locale === "zh" ? "演示项目，无真实客服。" : "No real support in this demo."}
              </div>
              <div className="text-sm">
                <div className="text-muted">support@example.com</div>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </Container>
  );
}

