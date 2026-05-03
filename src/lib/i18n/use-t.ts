"use client";

import { useAppStore } from "@/store/app-store";
import { type Locale, type MessageKey, messagesByLocale } from "./messages";

export function useT() {
  const locale = useAppStore((s) => s.locale);
  return (key: MessageKey) => messagesByLocale[locale][key];
}

export function getMessage(locale: Locale, key: MessageKey) {
  return messagesByLocale[locale][key];
}

