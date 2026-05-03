"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { useT } from "@/lib/i18n/use-t";
import { useAppStore } from "@/store/app-store";

type Msg =
  | { from: "user"; text: string }
  | { from: "bot"; full: string; shown: string; typing: boolean };

export function HelpWidget() {
  const t = useT();
  const reduce = useReducedMotion();
  const helpOpen = useAppStore((s) => s.helpOpen);
  const setHelpOpen = useAppStore((s) => s.setHelpOpen);

  const locale = useAppStore((s) => s.locale);
  const greeting =
    locale === "zh"
      ? "我可以帮你解答常见问题，或带你去帮助中心。"
      : "I can answer common questions or take you to the Help Center.";
  const [messages, setMessages] = useState<Msg[]>(() => [
    { from: "bot", full: greeting, shown: greeting, typing: false },
  ]);
  const typingTimer = useRef<number | null>(null);

  useEffect(() => {
    // keep greeting language in sync on locale switch (optional)
    const id = window.requestAnimationFrame(() => {
      setMessages([{ from: "bot", full: greeting, shown: greeting, typing: false }]);
      if (typingTimer.current) window.clearInterval(typingTimer.current);
      typingTimer.current = null;
    });
    return () => window.cancelAnimationFrame(id);
  }, [locale, greeting]);

  const quick = useMemo(
    () => [
      {
        key: "help.quick1" as const,
        answer:
          locale === "zh"
            ? "我们内部统一用公制（cm / kg）存储；切换英制只改变输入展示并自动换算。"
            : "We store everything in metric (cm/kg). Switching to imperial only changes input display and converts automatically.",
      },
      {
        key: "help.quick2" as const,
        answer:
          locale === "zh"
            ? "订阅可随时取消。本 demo 只演示到订阅弹窗为止。"
            : "You can cancel anytime. This demo ends after the subscription step.",
      },
      {
        key: "help.quick3" as const,
        answer:
          locale === "zh"
            ? "隐私政策在流程第 3 步的勾选处可打开（新标签页）。"
            : "You can open the Privacy Policy from Step 3 (in a new tab).",
      },
      {
        key: "help.quick4" as const,
        answer:
          locale === "zh"
            ? "点击 Start 进入分析流程：每一步都可以返回修改，最后会生成一份报告预览（demo）。"
            : "Tap Start to enter the analysis flow. You can go back any time; a report preview is generated at the end (demo).",
      },
    ],
    [locale],
  );

  function startTypingLast() {
    if (reduce) return;
    if (typingTimer.current) window.clearInterval(typingTimer.current);
    typingTimer.current = window.setInterval(() => {
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (!last || last.from !== "bot" || !last.typing) return prev;
        const nextLen = Math.min(last.full.length, last.shown.length + 1);
        const nextShown = last.full.slice(0, nextLen);
        const done = nextLen >= last.full.length;
        if (done && typingTimer.current) {
          window.clearInterval(typingTimer.current);
          typingTimer.current = null;
        }
        const nextLast: Msg = { ...last, shown: nextShown, typing: !done };
        return [...prev.slice(0, -1), nextLast];
      });
    }, locale === "zh" ? 16 : 20);
  }

  function ask(text: string, answer: string) {
    setMessages((m) => [
      ...m,
      { from: "user", text },
      reduce
        ? { from: "bot", full: answer, shown: answer, typing: false }
        : { from: "bot", full: answer, shown: "", typing: true },
    ]);
    if (!reduce) startTypingLast();
  }

  return (
    <div className="fixed bottom-5 right-5 z-40 sm:bottom-7 sm:right-7">
      <AnimatePresence>
        {helpOpen && (
          <>
            <motion.button
              type="button"
              aria-label={t("help.closeAria")}
              className="fixed inset-0 z-40 bg-black/10 backdrop-blur-[1px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setHelpOpen(false)}
            />
            <motion.div
              className="relative z-50 w-[calc(100vw-40px)] max-w-sm overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow)]"
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 18, scale: 0.985 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <div className="text-sm font-semibold text-foreground">{t("help.title")}</div>
                <button
                  type="button"
                  onClick={() => setHelpOpen(false)}
                  className="rounded-full px-2 py-1 text-sm text-muted transition hover:bg-surface-2/70 hover:text-foreground"
                >
                  ✕
                </button>
              </div>

              <div className="max-h-[40vh] space-y-3 overflow-auto px-4 py-4 sm:max-h-[360px]">
                {messages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`flex ${m.from === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[86%] rounded-2xl px-3 py-2 text-sm leading-relaxed ${
                        m.from === "user"
                          ? "bg-accent text-white"
                          : "bg-surface-2 text-foreground"
                      }`}
                    >
                      {m.from === "user" ? m.text : m.shown}
                      {m.from === "bot" && m.typing ? (
                        <span className="inline-block w-[0.5ch] opacity-60">▍</span>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-border px-4 py-3">
                <div className="mb-2 flex flex-wrap gap-2">
                  {quick.map((q) => (
                    <button
                      key={q.key}
                      type="button"
                      onClick={() => ask(t(q.key), q.answer)}
                      className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-foreground transition hover:bg-surface-2/70"
                    >
                      {t(q.key)}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {!helpOpen && (
        <motion.button
          type="button"
          onClick={() => setHelpOpen(true)}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-white shadow-[var(--shadow)]"
          whileTap={{ scale: 0.98 }}
          whileHover={{ y: -1 }}
          aria-label={t("nav.help")}
        >
          ?
        </motion.button>
      )}
    </div>
  );
}

