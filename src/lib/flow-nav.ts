import type { FlowData, Step2SubId, Step4SubId, StepId } from "@/store/app-store";

/** Same ordering as `nextNode` in flow-stage / flow-dialog (classic / flow-based) */
export function getFlowNode(step: 1 | 2 | 3 | 4, flow: FlowData): string {
  if (step === 1) {
    if (!flow.gender) return "gender";
    if (!flow.goal) return "goal";
    return "goal";
  }
  if (step === 2) {
    if (!flow.ageRange) return "age";
    if (!flow.heightCm) return "height";
    if (!flow.weightKg) return "weight";
    if (!flow.targetWeightKg) return "target";
    return "target";
  }
  if (step === 3) {
    return "frequency";
  }
  return "privacy";
}

/** Restore chat/stage sub-step from persisted flow when entering step 2. */
export function initialStep2Sub(flow: FlowData): Step2SubId {
  if (!flow.ageRange) return 0;
  if (!flow.heightCm) return 1;
  if (!flow.weightKg) return 2;
  if (!flow.targetWeightKg) return 3;
  return 3;
}

/** Restore step 4 sub when entering step 4 (privacy first). */
export function initialStep4Sub(flow: FlowData): Step4SubId {
  if (!flow.agreedPrivacy) return 0;
  return 0;
}

export type FlowNavContext = {
  step2Sub: Step2SubId;
  setStep2Sub: (n: Step2SubId) => void;
  step4Sub: Step4SubId;
  setStep4Sub: (n: Step4SubId) => void;
  setAnalyzing: (v: boolean) => void;
};

/**
 * One conceptual step backward inside the current flow step (1–4).
 * @returns whether the action was handled here (caller should not run generic prevStep)
 */
export function tryFlowInStepBack(
  step: 1 | 2 | 3 | 4,
  flow: FlowData,
  setFlow: (patch: Partial<FlowData>) => void,
  setStep: (s: StepId) => void,
  ctx?: FlowNavContext,
): boolean {
  if (step === 1) {
    if (!flow.gender) return false;
    if (!flow.goal) {
      setFlow({ gender: undefined });
      return true;
    }
    setFlow({ goal: undefined });
    return true;
  }

  if (step === 2 && ctx) {
    const sub = ctx.step2Sub;
    if (sub === 0) {
      setStep(1);
      return true;
    }
    if (sub === 1) {
      setFlow({ heightCm: undefined });
      ctx.setStep2Sub(0);
      return true;
    }
    if (sub === 2) {
      setFlow({ weightKg: undefined });
      ctx.setStep2Sub(1);
      return true;
    }
    if (sub === 3) {
      setFlow({ targetWeightKg: undefined });
      ctx.setStep2Sub(2);
      return true;
    }
  }

  if (step === 2) {
    const node = getFlowNode(step, flow);

    if (node === "target") {
      setFlow({ targetWeightKg: undefined });
      return true;
    }
    if (node === "weight") {
      setFlow({ weightKg: undefined });
      return true;
    }
    if (node === "height") {
      setFlow({ heightCm: undefined });
      return true;
    }
    if (node === "age") {
      setStep(1);
      return true;
    }
    return false;
  }

  if (step === 3) {
    if (flow.frequency !== undefined) {
      setFlow({ frequency: undefined });
      return true;
    }
    setStep(2);
    return true;
  }

  if (step === 4 && ctx) {
    if (ctx.step4Sub === 2) {
      ctx.setStep4Sub(0);
      ctx.setAnalyzing(false);
      setFlow({ agreedPrivacy: undefined });
      return true;
    }
    if (ctx.step4Sub === 1) {
      ctx.setStep4Sub(0);
      ctx.setAnalyzing(false);
      return true;
    }
    if (ctx.step4Sub === 0) {
      setStep(3);
      return true;
    }
  }

  return false;
}
