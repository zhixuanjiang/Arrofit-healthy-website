import type { ReactNode } from "react";

export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-3">
        <div className="text-sm font-semibold text-foreground">{label}</div>
        {hint && (
          <div className="max-w-[min(100%,28rem)] text-pretty text-xs leading-snug text-muted">{hint}</div>
        )}
      </div>
      {children}
      {error && <div className="text-xs text-red-600 dark:text-red-400">{error}</div>}
    </div>
  );
}

