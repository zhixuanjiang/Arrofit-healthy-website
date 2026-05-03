"use client";

import { useMemo, useState } from "react";
import { Field } from "@/components/ui/field";
import { PickerField } from "@/components/ui/picker-field";
import { WheelSheet, type WheelColumn } from "@/components/ui/wheel-sheet";
import { useT } from "@/lib/i18n/use-t";
import {
  DEFAULT_HEIGHT_CM,
  DEFAULT_HEIGHT_CM_IMPERIAL,
  defaultTargetKg,
  defaultWeightKg,
  defaultTargetLbLabel,
  defaultWeightLbLabel,
  metricKgWheelLabel,
} from "@/lib/flow-wheel-defaults";
import {
  flowHeightCmItemStrings,
  flowKgWheelStrings,
  flowLbWheelStrings,
  validateStep2Fields,
} from "@/lib/flow-validate";
import {
  cmToFtIn,
  cmToIn,
  ftInToCm,
  kgToLb,
  lbToKg,
  roundHalf,
  round1,
} from "@/lib/units";
import { useAppStore, type AgeRange } from "@/store/app-store";

type Touched = Partial<Record<"age" | "height" | "weight" | "target", boolean>>;

export function Step2Body() {
  const t = useT();
  const flow = useAppStore((s) => s.flow);
  const setFlow = useAppStore((s) => s.setFlow);

  const [touched, setTouched] = useState<Touched>({});
  const [picker, setPicker] = useState<
    null | "age" | "heightMetric" | "heightImperial" | "weight" | "target"
  >(null);

  const metric = flow.units === "metric";
  const heightFtIn = useMemo(
    () => (flow.heightCm ? cmToFtIn(flow.heightCm) : { ft: 5, inch: 6 }),
    [flow.heightCm],
  );
  const heightIn = useMemo(
    () => (flow.heightCm ? Math.round(cmToIn(flow.heightCm)) : 66),
    [flow.heightCm],
  );

  const displayWeight = useMemo(() => {
    if (!flow.weightKg) return "";
    return metric
      ? pad2(round1(flow.weightKg).toFixed(1))
      : String(Math.round(kgToLb(flow.weightKg)));
  }, [flow.weightKg, metric]);

  const displayTarget = useMemo(() => {
    if (!flow.targetWeightKg) return "";
    return metric
      ? pad2(round1(flow.targetWeightKg).toFixed(1))
      : String(Math.round(kgToLb(flow.targetWeightKg)));
  }, [flow.targetWeightKg, metric]);

  const errors = useMemo(() => {
    const v = validateStep2Fields(flow);
    return {
      age: v.age ? t(v.age) : undefined,
      height: v.height ? t(v.height) : undefined,
      weight: v.weight ? t(v.weight) : undefined,
      targetWeight: v.targetWeight ? t(v.targetWeight) : undefined,
    };
  }, [flow, t]);

  const ageItems = useMemo<AgeRange[]>(
    () => ["18-29", "30-39", "40-49", "50+"],
    [],
  );
  const ageValue = flow.ageRange ?? "";

  const cmItems = useMemo(() => flowHeightCmItemStrings(), []);
  const ftItems = useMemo(() => ["4", "5", "6", "7"], []);
  const inItems = useMemo(
    () => Array.from({ length: 12 }, (_, i) => String(i)),
    [],
  );
  const kgItems = useMemo(() => flowKgWheelStrings(), []);
  const lbItems = useMemo(() => flowLbWheelStrings(), []);

  const weightValue = metric
    ? flow.weightKg
      ? pad2(round1(flow.weightKg).toFixed(1))
      : ""
    : flow.weightKg
      ? String(Math.round(kgToLb(flow.weightKg)))
      : "";

  const targetValue = metric
    ? flow.targetWeightKg
      ? pad2(round1(flow.targetWeightKg).toFixed(1))
      : ""
    : flow.targetWeightKg
      ? String(Math.round(kgToLb(flow.targetWeightKg)))
      : "";

  const heightMetricValue = flow.heightCm ? String(Math.round(flow.heightCm)) : "";
  const heightImperialValue = flow.heightCm
    ? `${heightFtIn.ft}′${heightFtIn.inch}″`
    : "";

  const columns: WheelColumn[] = useMemo(() => {
    if (picker === "age") {
      return [
        {
          id: "age",
          items: ageItems,
          value: (flow.ageRange ?? ageItems[0]) as string,
          onChange: (next) => setFlow({ ageRange: next as AgeRange }),
        },
      ];
    }
    if (picker === "heightMetric") {
      return [
        {
          id: "cm",
          label: "cm",
          items: cmItems,
          value: heightMetricValue || String(DEFAULT_HEIGHT_CM),
          onChange: (next) => setFlow({ heightCm: Number(next) }),
        },
      ];
    }
    if (picker === "heightImperial") {
      return [
        {
          id: "ft",
          label: "ft",
          items: ftItems,
          value: String(heightFtIn.ft),
          onChange: (next) => {
            const cm = ftInToCm(Number(next), heightFtIn.inch);
            setFlow({ heightCm: Math.round(cm) });
          },
        },
        {
          id: "in",
          label: "in",
          items: inItems,
          value: String(heightFtIn.inch),
          onChange: (next) => {
            const cm = ftInToCm(heightFtIn.ft, Number(next));
            setFlow({ heightCm: Math.round(cm) });
          },
        },
      ];
    }
    if (picker === "weight") {
      return [
        metric
          ? {
              id: "kg",
              label: "kg",
              items: kgItems,
              value: weightValue || metricKgWheelLabel(defaultWeightKg(metric)),
              onChange: (next) =>
                setFlow({ weightKg: roundHalf(Number.parseFloat(next)) }),
            }
          : {
              id: "lb",
              label: "lb",
              items: lbItems,
              value: weightValue || defaultWeightLbLabel(),
              onChange: (next) =>
                setFlow({ weightKg: roundHalf(lbToKg(Number(next))) }),
            },
      ];
    }
    if (picker === "target") {
      return [
        metric
          ? {
              id: "kg2",
              label: "kg",
              items: kgItems,
              value: targetValue || metricKgWheelLabel(defaultTargetKg(metric)),
              onChange: (next) =>
                setFlow({ targetWeightKg: roundHalf(Number.parseFloat(next)) }),
            }
          : {
              id: "lb2",
              label: "lb",
              items: lbItems,
              value: targetValue || defaultTargetLbLabel(),
              onChange: (next) =>
                setFlow({ targetWeightKg: roundHalf(lbToKg(Number(next))) }),
            },
      ];
    }
    return [];
  }, [
    picker,
    ageItems,
    flow.ageRange,
    cmItems,
    heightMetricValue,
    heightFtIn.ft,
    heightFtIn.inch,
    ftItems,
    inItems,
    metric,
    kgItems,
    lbItems,
    weightValue,
    targetValue,
    setFlow,
  ]);

  function openPicker(next: NonNullable<typeof picker>) {
    // Ensure a value is written even if user taps Done immediately.
    if (next === "age" && !flow.ageRange) {
      setFlow({ ageRange: ageItems[0] });
    }
    if (next === "heightMetric" && !flow.heightCm) {
      setFlow({ heightCm: DEFAULT_HEIGHT_CM });
    }
    if (next === "heightImperial" && !flow.heightCm) {
      setFlow({ heightCm: DEFAULT_HEIGHT_CM_IMPERIAL });
    }
    if (next === "weight" && !flow.weightKg) {
      setFlow({ weightKg: defaultWeightKg(metric) });
    }
    if (next === "target" && !flow.targetWeightKg) {
      setFlow({ targetWeightKg: defaultTargetKg(metric) });
    }
    setPicker(next);
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2 rounded-2xl border border-border bg-surface-2/50 p-2">
        <div className="flex items-center justify-center gap-2">
          <div className="flex gap-1 rounded-full bg-surface px-1 py-1 shadow-[var(--shadow-sm)]">
            <button
              type="button"
              onClick={() => setFlow({ units: "metric" })}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                flow.units === "metric"
                  ? "bg-surface-2 text-foreground"
                  : "text-muted hover:text-foreground"
              }`}
            >
              {t("flow.units.metric")}
            </button>
            <button
              type="button"
              onClick={() => setFlow({ units: "imperial" })}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                flow.units === "imperial"
                  ? "bg-surface-2 text-foreground"
                  : "text-muted hover:text-foreground"
              }`}
            >
              {t("flow.units.imperial")}
            </button>
          </div>
        </div>
      </div>

      <Field label={t("step2.age")} error={touched.age ? errors.age : undefined}>
        <PickerField
          textAlign="center"
          value={ageValue || undefined}
          placeholder={metric ? "18-29" : "18-29"}
          onClick={() => {
            setTouched((s) => ({ ...s, age: true }));
            openPicker("age");
          }}
        />
      </Field>

      {metric ? (
        <div className="space-y-2">
          <p className="text-sm font-semibold leading-snug text-foreground">{t("step2.height")}</p>
          <PickerField
            textAlign="center"
            value={heightMetricValue ? `${heightMetricValue} cm` : undefined}
            placeholder={t("flow.fieldHint.heightMetric")}
            onClick={() => {
              setTouched((s) => ({ ...s, height: true }));
              openPicker("heightMetric");
            }}
          />
          {touched.height && errors.height ? (
            <div className="text-xs text-red-600 dark:text-red-400">{errors.height}</div>
          ) : null}
        </div>
      ) : (
        <div className="space-y-2">
          <p className="text-sm font-semibold leading-snug text-foreground">{t("step2.height")}</p>
          <PickerField
            textAlign="center"
            value={heightImperialValue || undefined}
            placeholder={t("flow.fieldHint.heightImperial")}
            onClick={() => {
              setTouched((s) => ({ ...s, height: true }));
              openPicker("heightImperial");
            }}
          />
          <div className="text-center text-xs text-muted">
            {heightIn ? `${heightIn} in` : t("flow.fieldHint.heightFtInLegend")}
          </div>
          {touched.height && errors.height ? (
            <div className="text-xs text-red-600 dark:text-red-400">{errors.height}</div>
          ) : null}
        </div>
      )}

      <Field
        label={t("step2.weight")}
        error={touched.weight ? errors.weight : undefined}
      >
        <PickerField
          textAlign="center"
          value={
            metric
              ? displayWeight
                ? `${displayWeight} kg`
                : undefined
              : displayWeight
                ? `${displayWeight} lb`
                : undefined
          }
          placeholder={
            metric
              ? t("flow.fieldHint.weightMetric")
              : t("flow.fieldHint.weightImperial")
          }
          onClick={() => {
            setTouched((s) => ({ ...s, weight: true }));
            openPicker("weight");
          }}
        />
      </Field>

      <Field
        label={t("step2.targetWeight")}
        error={touched.target ? errors.targetWeight : undefined}
      >
        <PickerField
          textAlign="center"
          value={
            metric
              ? displayTarget
                ? `${displayTarget} kg`
                : undefined
              : displayTarget
                ? `${displayTarget} lb`
                : undefined
          }
          placeholder={
            metric
              ? t("flow.fieldHint.targetMetric")
              : t("flow.fieldHint.targetImperial")
          }
          onClick={() => {
            setTouched((s) => ({ ...s, target: true }));
            openPicker("target");
          }}
        />
      </Field>

      <WheelSheet
        open={picker !== null}
        title={
          picker === "age"
            ? t("step2.age")
            : picker?.startsWith("height")
              ? t("step2.height")
              : picker === "weight"
                ? t("step2.weight")
                : t("step2.targetWeight")
        }
        columns={columns}
        onClose={() => setPicker(null)}
      />
    </div>
  );
}

function pad2(n: string) {
  const [intPart, fracPart = "0"] = n.split(".");
  const ints = intPart.padStart(2, "0");
  return `${ints}.${(fracPart + "0").slice(0, 1)}`;
}

