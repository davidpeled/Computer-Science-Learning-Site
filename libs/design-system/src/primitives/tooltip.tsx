import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import type { ReactElement, ReactNode } from "react";
import { cn } from "../utils/cn";

/**
 * Wrap a group of tooltips (a toolbar) in <TooltipGroup> so that once one is
 * open, neighbours open instantly with no animation (`data-instant`).
 */
export const TooltipGroup = BaseTooltip.Provider;

export interface TooltipProps {
  content: ReactNode;
  /** A single element; it becomes the trigger. */
  children: ReactElement;
  side?: "top" | "bottom" | "left" | "right";
  delay?: number;
}

export function Tooltip({ content, children, side = "top", delay = 500 }: TooltipProps) {
  return (
    <BaseTooltip.Root>
      <BaseTooltip.Trigger delay={delay} render={children} />
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner side={side} sideOffset={8} className="z-50">
          <BaseTooltip.Popup
            className={cn(
              "rounded-[7px] bg-ink px-2.5 py-1 text-xs font-medium text-canvas shadow-md",
              "origin-(--transform-origin) transition-[transform,opacity] duration-(--duration-tooltip) ease-out",
              "data-starting-style:scale-[0.97] data-starting-style:opacity-0",
              "data-ending-style:scale-[0.97] data-ending-style:opacity-0",
              "data-instant:duration-0",
            )}
          >
            {content}
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  );
}
