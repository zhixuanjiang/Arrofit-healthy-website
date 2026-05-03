import type { Frequency, Goal } from "@/store/app-store";

export function bmiFromKgCm(weightKg: number, heightCm: number) {
  const m = heightCm / 100;
  return weightKg / (m * m);
}

export function bmiLabel(bmi: number, locale: "en" | "zh" = "en") {
  if (locale === "zh") {
    if (bmi < 18.5) return "偏瘦";
    if (bmi < 25) return "正常";
    if (bmi < 30) return "超重";
    return "肥胖";
  }
  if (bmi < 18.5) return "Underweight";
  if (bmi < 25) return "Normal";
  if (bmi < 30) return "Overweight";
  return "Obesity";
}

export function weeklyRateKg(goal: Goal, frequency: Frequency) {
  const f = frequency ?? 1;
  const intensity = f === 0 ? 0 : f === 1 ? 1 : f === 2 ? 2 : 3;

  if (goal === "gain") {
    return 0.1 + intensity * 0.05; // 0.10 → 0.25
  }
  if (goal === "tone") {
    return 0.2 + intensity * 0.1; // 0.20 → 0.50
  }
  return 0.3 + intensity * 0.13; // 0.30 → 0.69
}

export function estimateGoalDate({
  goal,
  frequency,
  currentKg,
  targetKg,
  now = new Date(),
}: {
  goal: Goal;
  frequency: Frequency;
  currentKg: number;
  targetKg: number;
  now?: Date;
}) {
  const rate = weeklyRateKg(goal, frequency);
  const diff = Math.abs(currentKg - targetKg);
  const weeks = Math.max(1, Math.ceil(diff / rate));
  const ms = weeks * 7 * 24 * 60 * 60 * 1000;
  return new Date(now.getTime() + ms);
}

export function formatDateShort(date: Date, locale: "zh" | "en") {
  const formatter = new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });
  return formatter.format(date);
}

