import { FlowShell } from "@/components/flow/flow-shell";
import { Suspense } from "react";

export default function FlowPage() {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Suspense>
        {/** `contents` lets FlowShell participate in the outer flex column (Suspense has no DOM box). */}
        <div className="contents">
          <FlowShell />
        </div>
      </Suspense>
    </div>
  );
}

