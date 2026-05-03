"use client";

import { useEffect, useState } from "react";
import { CursorFollower } from "@/components/cursor-follower";
import { HelpWidget } from "@/components/help/help-widget";
import { TopNav } from "@/components/top-nav";
import { useAppStore } from "@/store/app-store";

export function AppChrome({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    void Promise.resolve(useAppStore.persist.rehydrate()).then(() =>
      setHydrated(true),
    );
  }, []);

  return (
    <div className="flex min-h-dvh w-full flex-col">
      <div className="shrink-0">
        <TopNav />
      </div>
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      {hydrated && (
        <>
          <CursorFollower />
          <HelpWidget />
        </>
      )}
    </div>
  );
}

