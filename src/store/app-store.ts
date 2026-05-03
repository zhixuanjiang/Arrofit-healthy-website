import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Locale = "zh" | "en";
export type Units = "metric" | "imperial";

export type Gender = "male" | "female";
export type Goal = "lose" | "gain" | "tone";
export type Frequency = 0 | 1 | 2 | 3;
export type AgeRange = "18-29" | "30-39" | "40-49" | "50+";

export type StepId = 1 | 2 | 3 | 4;

/** Which sub-question is shown within step 2 (chat/stage); flow fields may lag until Next. */
export type Step2SubId = 0 | 1 | 2 | 3;
/** Step 4: 0 = privacy, 1 = analyzing, 2 = report */
export type Step4SubId = 0 | 1 | 2;

export type FlowData = {
  gender?: Gender;
  goal?: Goal;
  units: Units;
  ageRange?: AgeRange;
  heightCm?: number;
  weightKg?: number;
  targetWeightKg?: number;
  frequency?: Frequency;
  agreedPrivacy?: boolean;
};

type AppState = {
  locale: Locale;
  setLocale: (locale: Locale) => void;

  helpOpen: boolean;
  setHelpOpen: (open: boolean) => void;

  step: StepId;
  setStep: (step: StepId) => void;
  nextStep: () => void;
  prevStep: () => void;

  flow: FlowData;
  setFlow: (patch: Partial<FlowData>) => void;
  resetFlow: () => void;

  step2Sub: Step2SubId;
  setStep2Sub: (n: Step2SubId) => void;
  step4Sub: Step4SubId;
  setStep4Sub: (n: Step4SubId) => void;

  analyzing: boolean;
  setAnalyzing: (v: boolean) => void;

  subscribeOpen: boolean;
  setSubscribeOpen: (v: boolean) => void;
  demoDone: boolean;
  setDemoDone: (v: boolean) => void;
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      locale: "zh",
      setLocale: (locale) => set({ locale }),

      helpOpen: false,
      setHelpOpen: (open) => set({ helpOpen: open }),

      step: 1,
      setStep: (step) => set({ step }),
      nextStep: () =>
        set((s) => ({ step: (Math.min(4, s.step + 1) as StepId) })),
      prevStep: () =>
        set((s) => ({ step: (Math.max(1, s.step - 1) as StepId) })),

      flow: {
        units: "metric",
      },
      setFlow: (patch) => set((s) => ({ flow: { ...s.flow, ...patch } })),
      resetFlow: () =>
        set({
          step: 1,
          analyzing: false,
          subscribeOpen: false,
          demoDone: false,
          flow: { units: "metric" },
          step2Sub: 0,
          step4Sub: 0,
        }),

      step2Sub: 0,
      setStep2Sub: (step2Sub) => set({ step2Sub }),
      step4Sub: 0,
      setStep4Sub: (step4Sub) => set({ step4Sub }),

      analyzing: false,
      setAnalyzing: (v) => set({ analyzing: v }),

      subscribeOpen: false,
      setSubscribeOpen: (v) => set({ subscribeOpen: v }),
      demoDone: false,
      setDemoDone: (v) => set({ demoDone: v }),
    }),
    {
      name: "web-app",
      skipHydration: true,
      partialize: (s) => ({
        locale: s.locale,
        step: s.step,
        flow: s.flow,
        demoDone: s.demoDone,
        step2Sub: s.step2Sub,
        step4Sub: s.step4Sub,
      }),
      merge: (persisted, current) => {
        const p = persisted as Partial<AppState> & { step?: number; step4Sub?: Step4SubId } | undefined;
        if (!p) return { ...current };
        const ls = p.step as number | undefined;
        let step: StepId = current.step;
        let step4Sub: Step4SubId = current.step4Sub;
        if (ls === 5) {
          step = 4;
          step4Sub = 2;
        } else if (ls === 4) {
          step = 4;
          step4Sub = p.step4Sub ?? 1;
        } else if (ls === 3 || ls === 2 || ls === 1) {
          step = ls as StepId;
          step4Sub = p.step4Sub ?? 0;
        } else if (ls != null) {
          step = (ls as StepId) <= 4 ? (ls as StepId) : 4;
        }
        return {
          ...current,
          locale: p.locale ?? current.locale,
          flow: p.flow ?? current.flow,
          demoDone: p.demoDone ?? current.demoDone,
          step,
          step4Sub,
          step2Sub: p.step2Sub ?? current.step2Sub,
        };
      },
    },
  ),
);
