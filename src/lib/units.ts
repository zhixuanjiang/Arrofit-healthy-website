import type { Units } from "@/store/app-store";

export function round1(n: number) {
  return Math.round(n * 10) / 10;
}

export function roundHalf(n: number) {
  return Math.round(n * 2) / 2;
}

export function kgToLb(kg: number) {
  return kg * 2.2046226218;
}

export function lbToKg(lb: number) {
  return lb / 2.2046226218;
}

export function cmToIn(cm: number) {
  return cm / 2.54;
}

export function inToCm(inches: number) {
  return inches * 2.54;
}

export function cmToFtIn(cm: number) {
  const totalIn = cmToIn(cm);
  const ft = Math.floor(totalIn / 12);
  const inch = Math.round(totalIn - ft * 12);
  return { ft, inch };
}

export function ftInToCm(ft: number, inch: number) {
  return inToCm(ft * 12 + inch);
}

export function formatHeight(cm: number, units: Units) {
  if (units === "metric") return `${Math.round(cm)} cm`;
  const { ft, inch } = cmToFtIn(cm);
  return `${ft}′${inch}″`;
}

export function formatWeight(kg: number, units: Units) {
  if (units === "metric") return `${roundHalf(kg).toFixed(1)} kg`;
  return `${Math.round(kgToLb(kg))} lb`;
}

