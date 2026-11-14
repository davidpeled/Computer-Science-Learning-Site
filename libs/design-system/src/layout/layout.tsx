import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { cn } from "../utils/cn";

/** Page-width wrapper with responsive gutters. */
export function Container({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mx-auto w-full max-w-(--content-max) px-(--gutter)", className)} {...props} />;
}

export interface FieldScopeProps extends HTMLAttributes<HTMLDivElement> {
  /** OKLCH hue from the field manifest. */
  hue: number;
  children: ReactNode;
}

/**
 * Re-colors everything inside with a field's accent. The token layer derives
 * the whole accent family from --field-hue (see tokens.css "Field scope").
 */
export function FieldScope({ hue, style, ...props }: FieldScopeProps) {
  return <div data-field-scope="" style={{ "--field-hue": hue, ...style } as CSSProperties} {...props} />;
}

/** A raised surface. Panels group related content; they are not decoration. */
export function Panel({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-panel bg-surface shadow-sm", className)} {...props} />;
}
