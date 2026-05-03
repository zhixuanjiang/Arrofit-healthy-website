import { ftInToCm, lbToKg, round1, roundHalf } from "@/lib/units";

/** Match `flow.fieldHint.heightMetric` (170 cm). */
export const DEFAULT_HEIGHT_CM = 170;

/** Match `flow.fieldHint.heightImperial` (5′6″). */
export const DEFAULT_HEIGHT_CM_IMPERIAL = Math.round(ftInToCm(5, 6));

/** Match `flow.fieldHint.weightMetric` / `weightImperial`. */
export const DEFAULT_WEIGHT_KG_METRIC = 62.5;
export const DEFAULT_WEIGHT_LB = 138;

/** Match `flow.fieldHint.targetMetric` / `targetImperial`. */
export const DEFAULT_TARGET_KG_METRIC = 58.0;
export const DEFAULT_TARGET_LB = 128;

export function flowPad2(n: string) {
  const [intPart, fracPart = "0"] = n.split(".");
  const ints = intPart.padStart(2, "0");
  return `${ints}.${(fracPart + "0").slice(0, 1)}`;
}

export function defaultWeightKg(metric: boolean) {
  return metric ? DEFAULT_WEIGHT_KG_METRIC : roundHalf(lbToKg(DEFAULT_WEIGHT_LB));
}

export function defaultTargetKg(metric: boolean) {
  return metric ? DEFAULT_TARGET_KG_METRIC : roundHalf(lbToKg(DEFAULT_TARGET_LB));
}

/** Wheel row label for a metric kg value (same format as `kgItems` in flow pickers). */
export function metricKgWheelLabel(kg: number) {
  return flowPad2(round1(kg).toFixed(1));
}

export function imperialLbWheelLabel(lb: number) {
  return String(Math.round(lb));
}

export function defaultWeightLbLabel() {
  return imperialLbWheelLabel(DEFAULT_WEIGHT_LB);
}

export function defaultTargetLbLabel() {
  return imperialLbWheelLabel(DEFAULT_TARGET_LB);
}
