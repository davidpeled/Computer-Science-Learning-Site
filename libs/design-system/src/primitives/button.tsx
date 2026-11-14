import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "../utils/cn";

/**
 * Exported so links (next/link or <a>) can look like buttons without the DS
 * depending on a router: <Link className={buttonStyles({ intent: "primary" })} />
 *
 * Motion: press feedback is scale(0.97) over 160ms ease-out. Hover is color only,
 * gated to real hover devices.
 */
export const buttonStyles = cva(
  [
    "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap font-medium",
    "rounded-control outline-none select-none",
    "transition-[transform,background-color,color,box-shadow] duration-(--duration-press) ease-out",
    "active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
    "[&_svg]:size-[1.1em] [&_svg]:shrink-0",
  ],
  {
    variants: {
      intent: {
        primary: "bg-ink text-canvas shadow-sm hover-capable:hover:bg-ink-soft",
        accent: "bg-accent text-accent-ink shadow-sm hover-capable:hover:bg-accent-strong",
        secondary: "bg-surface text-ink shadow-sm hover-capable:hover:bg-surface-raised",
        ghost: "text-ink-soft hover-capable:hover:bg-surface-sunken hover-capable:hover:text-ink",
      },
      size: {
        sm: "h-8 px-3 text-sm",
        md: "h-10 px-4 text-sm",
        lg: "h-12 px-5 text-base",
        icon: "size-9",
        "icon-sm": "size-8",
      },
    },
    defaultVariants: { intent: "secondary", size: "md" },
  },
);

export type ButtonStyleProps = VariantProps<typeof buttonStyles>;

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, ButtonStyleProps {}

export function Button({ className, intent, size, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={cn(buttonStyles({ intent, size }), className)} {...props} />;
}
