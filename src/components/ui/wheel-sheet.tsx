"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/use-t";

const ease = [0.22, 1, 0.36, 1] as const;

export type WheelColumn = {
  id: string;
  label?: string;
  items: string[];
  value: string;
  onChange: (next: string) => void;
};

export function WheelSheet({
  open,
  title,
  columns,
  onClose,
}: {
  open: boolean;
  title: string;
  columns: WheelColumn[];
  onClose: () => void;
}) {
  const t = useT();
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button
            type="button"
            aria-label={t("flow.wheelCloseAria")}
            className="fixed inset-0 z-40 bg-black/20 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="fixed inset-x-0 bottom-0 z-50 mx-auto w-full max-w-xl rounded-t-[28px] border border-border bg-surface p-5 shadow-[var(--shadow)] sm:bottom-6 sm:rounded-[28px]"
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.985 }}
            transition={{ duration: 0.28, ease }}
            role="dialog"
            aria-modal="true"
          >
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold text-foreground">{title}</div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full px-2 py-1 text-sm text-muted transition hover:bg-surface-2/70 hover:text-foreground"
              >
                ✕
              </button>
            </div>

            <div className="mt-5 grid gap-3" style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}>
              {columns.map((c) => (
                <div key={c.id} className="min-w-0">
                  {c.label && (
                    <div className="mb-2 text-xs font-semibold tracking-[0.18em] text-muted">
                      {c.label}
                    </div>
                  )}
                  <Wheel
                    items={c.items}
                    value={c.value}
                    onChange={c.onChange}
                  />
                </div>
              ))}
            </div>

            <div className="mt-5">
              <Button className="w-full" onClick={onClose}>
                {t("flow.wheelDone")}
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function scrollTopToCenterIndex(
  index: number,
  itemH: number,
  pad: number,
  clientHeight: number,
  scrollHeight: number,
) {
  const raw = pad + index * itemH + itemH / 2 - clientHeight / 2;
  const maxTop = Math.max(0, scrollHeight - clientHeight);
  return Math.max(0, Math.min(maxTop, raw));
}

function clientScrollTopToIndex(
  scrollTop: number,
  itemH: number,
  pad: number,
  clientHeight: number,
  len: number,
) {
  const center = scrollTop + clientHeight / 2;
  const idx = Math.round((center - pad - itemH / 2) / itemH);
  return Math.max(0, Math.min(len - 1, idx));
}

function Wheel({
  items,
  value,
  onChange,
}: {
  items: string[];
  value: string;
  onChange: (next: string) => void;
}) {
  const itemH = 40;
  const pad = itemH * 2;
  const ref = useRef<HTMLDivElement>(null);
  const syncingRef = useRef(false);
  /** False until programmatic scroll-to-value has settled; avoids spurious onChange from scrollTop≈0. */
  const layoutCommittedRef = useRef(false);
  const layoutCommitTimerRef = useRef<number | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const valueRef = useRef(value);
  valueRef.current = value;
  const [dragging, setDragging] = useState(false);
  const raf = useRef<number | null>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportH, setViewportH] = useState(200);

  const index = useMemo(() => {
    const i = items.indexOf(value);
    return i >= 0 ? i : 0;
  }, [items, value]);

  function scrollToIndex(i: number, behavior: ScrollBehavior) {
    const el = ref.current;
    if (!el) return;
    const ch = el.clientHeight;
    if (ch < 8) return;
    const top = scrollTopToCenterIndex(i, itemH, pad, ch, el.scrollHeight);
    syncingRef.current = true;
    el.scrollTo({ top, behavior });
    window.setTimeout(() => {
      syncingRef.current = false;
    }, behavior === "auto" ? 72 : 320);
  }

  /** Keep the highlighted row aligned with `value` / `index` after mount, sheet open, or resize. */
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (dragging) return;

    const scheduleLayoutCommitted = () => {
      if (layoutCommitTimerRef.current != null) {
        window.clearTimeout(layoutCommitTimerRef.current);
        layoutCommitTimerRef.current = null;
      }
      layoutCommittedRef.current = false;
      layoutCommitTimerRef.current = window.setTimeout(() => {
        layoutCommittedRef.current = true;
        layoutCommitTimerRef.current = null;
      }, 120);
    };

    const run = () => {
      const ch = el.clientHeight;
      if (ch < 8) return;
      scrollToIndex(index, "auto");
      scheduleLayoutCommitted();
      setScrollTop(el.scrollTop);
      setViewportH(ch);
    };

    run();
    const r1 = requestAnimationFrame(run);
    const ro = new ResizeObserver(() => {
      requestAnimationFrame(run);
    });
    ro.observe(el);
    return () => {
      cancelAnimationFrame(r1);
      ro.disconnect();
      if (layoutCommitTimerRef.current != null) {
        window.clearTimeout(layoutCommitTimerRef.current);
        layoutCommitTimerRef.current = null;
      }
    };
  }, [dragging, index, itemH, pad, items.length]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let t: number | null = null;

    const onScroll = () => {
      if (syncingRef.current) {
        requestAnimationFrame(() => {
          setScrollTop(el.scrollTop);
          setViewportH(el.clientHeight || 200);
        });
        return;
      }
      setDragging(true);
      if (raf.current) cancelAnimationFrame(raf.current);
      raf.current = requestAnimationFrame(() => {
        setScrollTop(el.scrollTop);
        setViewportH(el.clientHeight || 200);
      });
      if (t) window.clearTimeout(t);
      t = window.setTimeout(() => {
        if (syncingRef.current) return;
        if (!layoutCommittedRef.current) return;
        const ch = el.clientHeight || 200;
        const idx = clientScrollTopToIndex(el.scrollTop, itemH, pad, ch, items.length);
        const next = items[idx];
        if (next !== valueRef.current) {
          onChangeRef.current(next);
        }
        const targetTop = scrollTopToCenterIndex(idx, itemH, pad, ch, el.scrollHeight);
        syncingRef.current = true;
        el.scrollTo({ top: targetTop, behavior: "smooth" });
        window.setTimeout(() => {
          syncingRef.current = false;
          setDragging(false);
        }, 320);
      }, 72);
    };

    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (t) window.clearTimeout(t);
      if (raf.current) cancelAnimationFrame(raf.current);
      el.removeEventListener("scroll", onScroll);
    };
  }, [items, itemH, pad, items.length]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    setScrollTop(el.scrollTop);
    setViewportH(el.clientHeight || 200);
  }, []);

  const centerY = scrollTop + viewportH / 2;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-border bg-surface-2/35">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-surface via-surface/70 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-surface via-surface/70 to-transparent" />
      <div className="pointer-events-none absolute inset-x-4 top-1/2 h-10 -translate-y-1/2 rounded-xl border border-accent/20 bg-surface/60" />
      <div
        ref={ref}
        className="max-h-[200px] overflow-y-auto scroll-smooth [scrollbar-width:none] [scroll-snap-type:y_proximity] [&::-webkit-scrollbar]:hidden"
        style={{ paddingTop: pad, paddingBottom: pad, overscrollBehavior: "contain" }}
      >
        {items.map((it, i) => {
          const itemCenter = pad + i * itemH + itemH / 2;
          const dist = itemCenter - centerY;
          const n = Math.max(-1, Math.min(1, dist / (itemH * 3)));
          const rotateX = n * 32;
          const scale = 1 - Math.min(0.18, Math.abs(n) * 0.18);
          const fade = 1 - Math.min(0.72, Math.abs(n) * 0.72);
          const blur = Math.min(1.2, Math.abs(n) * 1.2);

          return (
            <button
              key={`${i}-${it}`}
              type="button"
              tabIndex={-1}
              className={`flex h-10 w-full cursor-pointer select-none items-center justify-center border-0 bg-transparent px-2 text-sm transition outline-none ring-0 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 ${
                it === value ? "font-bold text-foreground" : "text-muted/50"
              }`}
              style={{
                scrollSnapAlign: "center",
                transform: `perspective(900px) rotateX(${rotateX}deg) scale(${scale})`,
                opacity: it === value ? 1 : fade,
                filter: it === value ? "none" : `blur(${blur}px)`,
                willChange: "transform, opacity, filter",
              }}
              onClick={() => {
                onChangeRef.current(it);
                const el = ref.current;
                if (!el) return;
                const ch = el.clientHeight;
                if (ch < 8) return;
                const top = scrollTopToCenterIndex(i, itemH, pad, ch, el.scrollHeight);
                syncingRef.current = true;
                el.scrollTo({ top, behavior: "auto" });
                setScrollTop(el.scrollTop);
                setViewportH(ch);
                window.setTimeout(() => {
                  syncingRef.current = false;
                }, 48);
              }}
            >
              {it}
            </button>
          );
        })}
      </div>
    </div>
  );
}

