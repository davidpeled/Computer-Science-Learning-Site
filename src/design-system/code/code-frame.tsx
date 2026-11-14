import type { ReactNode } from "react";
import { cn } from "../utils/cn";
import { CopyButton } from "./copy-button";

export interface CodeFrameProps {
  /** Shown in the header, e.g. a file name or "TypeScript". */
  label?: string;
  /** Raw source, used by the copy button. */
  code: string;
  children: ReactNode;
  className?: string;
}

/** Chrome around highlighted code: header with label and copy action. */
export function CodeFrame({ label, code, children, className }: CodeFrameProps) {
  return (
    <div className={cn("ds-code overflow-hidden rounded-panel bg-surface shadow-sm", className)}>
      <div className="flex h-10 items-center justify-between gap-3 border-b border-line pr-1.5 pl-4">
        <span className="truncate text-xs font-medium text-ink-muted">{label}</span>
        <CopyButton value={code} />
      </div>
      {children}
    </div>
  );
}
