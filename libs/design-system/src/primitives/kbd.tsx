import type { HTMLAttributes } from "react";
import { cn } from "../utils/cn";

export function Kbd({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return (
    <kbd
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] px-1.5",
        "bg-surface text-[0.6875rem] font-medium text-ink-muted shadow-sm",
        className,
      )}
      {...props}
    />
  );
}
