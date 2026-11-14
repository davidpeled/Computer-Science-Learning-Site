import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { cn } from "../utils/cn";

export const headingStyles = cva("text-ink text-balance", {
  variants: {
    level: {
      display: "text-display font-[750] leading-[0.98] tracking-(--tracking-display)",
      1: "text-3xl font-bold leading-[1.08] tracking-(--tracking-display)",
      2: "text-2xl font-bold tracking-(--tracking-heading)",
      3: "text-xl font-semibold tracking-(--tracking-heading)",
      4: "text-lg font-semibold",
    },
  },
  defaultVariants: { level: 2 },
});

type HeadingTag = "h1" | "h2" | "h3" | "h4" | "p";

export interface HeadingProps extends HTMLAttributes<HTMLHeadingElement>, VariantProps<typeof headingStyles> {
  as?: HeadingTag;
}

/** Visual level and semantic tag are independent: pick both deliberately. */
export function Heading({ as: Tag = "h2", level, className, ...props }: HeadingProps) {
  return <Tag className={cn(headingStyles({ level }), className)} {...props} />;
}

export const textStyles = cva("text-pretty", {
  variants: {
    size: { sm: "text-sm", base: "text-base", lg: "text-lg leading-relaxed" },
    tone: { ink: "text-ink", soft: "text-ink-soft", muted: "text-ink-muted" },
    measure: { true: "max-w-(--measure)", false: "" },
  },
  defaultVariants: { size: "base", tone: "soft", measure: true },
});

export interface TextProps extends HTMLAttributes<HTMLParagraphElement>, VariantProps<typeof textStyles> {}

export function Text({ className, size, tone, measure, ...props }: TextProps) {
  return <p className={cn(textStyles({ size, tone, measure }), className)} {...props} />;
}

/**
 * Long-form explanation copy. Styles plain HTML children (p, ul, ol, strong,
 * code, a) so lesson authors can write natural markup.
 */
export function Prose({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "max-w-(--measure) text-base leading-[1.7] text-ink-soft",
        "[&>*+*]:mt-4 [&_strong]:font-semibold [&_strong]:text-ink",
        "[&_ul]:list-disc [&_ol]:list-decimal [&_ol,&_ul]:pl-5 [&_li+li]:mt-1.5 [&_li]:marker:text-ink-muted",
        "[&_a]:font-medium [&_a]:text-accent-strong [&_a]:underline [&_a]:decoration-accent/40 [&_a]:underline-offset-3",
        "[&_:not(pre)>code]:rounded-[5px] [&_:not(pre)>code]:bg-surface-sunken [&_:not(pre)>code]:px-1.5",
        "[&_:not(pre)>code]:py-0.5 [&_:not(pre)>code]:text-[0.875em] [&_:not(pre)>code]:text-ink",
        className,
      )}
      {...props}
    />
  );
}
