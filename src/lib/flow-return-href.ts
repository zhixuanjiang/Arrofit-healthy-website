"use client";

import { useEffect, useState } from "react";

const FLOW_UI_MODES = ["chat", "classic", "stage"] as const;

/** Path for `returnTo` from policy links — includes `?ui=` when a mode is stored. */
export function getFlowReturnToPath(): string {
  if (typeof window === "undefined") return "/flow";
  const m = window.localStorage.getItem("flowUiMode");
  if ((FLOW_UI_MODES as readonly string[]).includes(m ?? "")) {
    return `/flow?ui=${m}`;
  }
  return "/flow";
}

/** Full privacy policy URL with encoded return path (client-updated after mount). */
export function useFlowPrivacyHref(): string {
  const [href, setHref] = useState(
    () =>
      `/policies/privacy?returnTo=${encodeURIComponent(
        typeof window !== "undefined" ? getFlowReturnToPath() : "/flow",
      )}`,
  );
  useEffect(() => {
    setHref(
      `/policies/privacy?returnTo=${encodeURIComponent(getFlowReturnToPath())}`,
    );
  }, []);
  return href;
}
