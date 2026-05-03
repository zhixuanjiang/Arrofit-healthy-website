import { flowPad2 } from "@/lib/flow-wheel-defaults";
import type { MessageKey } from "@/lib/i18n/messages";
import type { FlowData, Goal } from "@/store/app-store";
import { kgToLb } from "@/lib/units";

/** Height wheel + validation (cm). */
export const HEIGHT_MIN_CM = 120;
export const HEIGHT_MAX_CM = 220;

/** Weight / target wheel + validation (kg). */
export const WEIGHT_MIN_KG = 30;
export const WEIGHT_MAX_KG = 200;

/** For `goal === "tone"`: max |target − current| (kg). */
export const TONE_MAX_ABS_DELTA_KG = 20;

export type Step2FieldErrors = {
  age?: MessageKey;
  height?: MessageKey;
  weight?: MessageKey;
  targetWeight?: MessageKey;
};

export type FlowStep2Input = Pick<
  FlowData,
  "ageRange" | "heightCm" | "weightKg" | "targetWeightKg" | "goal"
>;

export function isFlowHeightOutOfRange(cm: number | undefined | null): boolean {
  if (cm == null) return false;
  return cm < HEIGHT_MIN_CM || cm > HEIGHT_MAX_CM;
}

export function isFlowWeightOutOfRange(kg: number | undefined | null): boolean {
  if (kg == null) return false;
  return kg < WEIGHT_MIN_KG || kg > WEIGHT_MAX_KG;
}

function goalTargetConflictKey(
  goal: Goal | undefined,
  weightKg: number,
  targetKg: number,
): MessageKey | undefined {
  if (!goal) return undefined;
  if (goal === "lose" && targetKg > weightKg + 1) return "step2.error.targetLose";
  if (goal === "gain" && targetKg < weightKg - 1) return "step2.error.targetGain";
  if (goal === "tone" && Math.abs(targetKg - weightKg) > TONE_MAX_ABS_DELTA_KG) {
    return "step2.error.toneTarget";
  }
  return undefined;
}

/**
 * Field-level validation for Step 2. At most one issue per field; priority is
 * required → range → goal/tone consistency (so a vague range message does not
 * hide a clearer goal error).
 */
export function validateStep2Fields(flow: FlowStep2Input): Step2FieldErrors {
  const out: Step2FieldErrors = {};

  if (!flow.ageRange) out.age = "step2.error.required";

  if (!flow.heightCm) out.height = "step2.error.required";
  else if (isFlowHeightOutOfRange(flow.heightCm)) out.height = "step2.error.rangeHeight";

  if (!flow.weightKg) out.weight = "step2.error.required";
  else if (isFlowWeightOutOfRange(flow.weightKg)) out.weight = "step2.error.rangeWeight";

  if (!flow.targetWeightKg) out.targetWeight = "step2.error.required";
  else if (isFlowWeightOutOfRange(flow.targetWeightKg)) {
    out.targetWeight = "step2.error.rangeTarget";
  } else if (flow.weightKg && flow.goal) {
    const k = goalTargetConflictKey(flow.goal, flow.weightKg, flow.targetWeightKg);
    if (k) out.targetWeight = k;
  }

  return out;
}

export function isStep2Valid(flow: FlowStep2Input): boolean {
  const e = validateStep2Fields(flow);
  return !e.age && !e.height && !e.weight && !e.targetWeight;
}

/** Message key for height draft when advancing from the height step (missing vs range). */
export function heightStepMessageKey(cm: number | undefined | null): MessageKey | undefined {
  if (cm == null || cm === 0) return "step2.error.required";
  if (isFlowHeightOutOfRange(cm)) return "step2.error.rangeHeight";
  return undefined;
}

export function weightStepMessageKey(kg: number | undefined | null): MessageKey | undefined {
  if (kg == null || kg === 0) return "step2.error.required";
  if (isFlowWeightOutOfRange(kg)) return "step2.error.rangeWeight";
  return undefined;
}

/** Full target check including range + goal/tone vs current weight. */
export function targetStepMessageKey(flow: FlowStep2Input, targetKg: number | undefined | null): MessageKey | undefined {
  if (targetKg == null || targetKg === 0) return "step2.error.required";
  if (isFlowWeightOutOfRange(targetKg)) return "step2.error.rangeTarget";
  if (flow.weightKg && flow.goal) {
    return goalTargetConflictKey(flow.goal, flow.weightKg, targetKg);
  }
  return undefined;
}

export function flowHeightCmItemStrings(): string[] {
  return Array.from({ length: HEIGHT_MAX_CM - HEIGHT_MIN_CM + 1 }, (_, i) =>
    String(HEIGHT_MIN_CM + i),
  );
}

export function flowKgWheelStrings(): string[] {
  const out: string[] = [];
  const iMin = WEIGHT_MIN_KG * 2;
  const iMax = WEIGHT_MAX_KG * 2;
  for (let i = iMin; i <= iMax; i++) {
    out.push(flowPad2((i / 2).toFixed(1)));
  }
  return out;
}

export function flowLbWheelStrings(): string[] {
  /** `round(kg→lb)` then `lb→kg` can fall outside [MIN, MAX] (e.g. 66 lb < 30 kg, 441 lb > 200 kg). */
  const lo = Math.ceil(kgToLb(WEIGHT_MIN_KG));
  const hi = Math.floor(kgToLb(WEIGHT_MAX_KG));
  return Array.from({ length: Math.max(0, hi - lo + 1) }, (_, i) => String(lo + i));
}
