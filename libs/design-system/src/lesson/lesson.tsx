import { Info, Lightbulb, TriangleAlert } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../utils/cn";
import { Heading } from "../typography/typography";

/**
 * Teaching composites. A lesson is a sequence of sections, so sections are
 * numbered — the number encodes reading order, it is not decoration.
 */

export interface LessonSectionProps extends HTMLAttributes<HTMLElement> {
  /** Anchor id; also used by the on-page outline. */
  id: string;
  /** Position in the lesson, starting at 1. */
  step?: number;
  title: string;
  children: ReactNode;
}

export function LessonSection({ id, step, title, children, className, ...props }: LessonSectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("scroll-mt-24", className)} {...props}>
      <div className="mb-5 flex items-baseline gap-3">
        {step !== undefined && (
          <span aria-hidden className="tabular text-sm font-semibold text-accent">
            {step}.
          </span>
        )}
        <Heading id={`${id}-title`} as="h2" level={3}>
          {title}
        </Heading>
      </div>
      {children}
    </section>
  );
}

const calloutMeta = {
  note: { icon: Info, color: "text-note", label: "Note" },
  tip: { icon: Lightbulb, color: "text-tip", label: "Tip" },
  warn: { icon: TriangleAlert, color: "text-warn", label: "Watch out" },
} as const;

export interface CalloutProps extends HTMLAttributes<HTMLElement> {
  kind?: keyof typeof calloutMeta;
  title?: string;
}

export function Callout({ kind = "note", title, children, className, ...props }: CalloutProps) {
  const meta = calloutMeta[kind];
  const Icon = meta.icon;
  return (
    <aside
      className={cn("flex max-w-(--measure) gap-3 rounded-panel bg-surface-sunken px-4 py-3.5", className)}
      {...props}
    >
      <Icon aria-hidden className={cn("mt-1 size-4 shrink-0", meta.color)} />
      <div className="text-sm leading-relaxed text-ink-soft">
        <p className="font-semibold text-ink">{title ?? meta.label}</p>
        <div className="mt-0.5">{children}</div>
      </div>
    </aside>
  );
}

/**
 * The one sentence a reader should remember. Use once per lesson.
 */
export function KeyIdea({ children, className, ...props }: HTMLAttributes<HTMLQuoteElement>) {
  return (
    <blockquote
      className={cn(
        "max-w-(--measure) border-l-[3px] border-accent pl-5 text-xl leading-snug font-semibold tracking-(--tracking-heading) text-ink",
        className,
      )}
      {...props}
    >
      {children}
    </blockquote>
  );
}

export interface FigureProps extends HTMLAttributes<HTMLElement> {
  caption?: ReactNode;
}

/** Frames a visualization or diagram. Breaks out wider than the text column. */
export function Figure({ caption, children, className, ...props }: FigureProps) {
  return (
    <figure className={cn("my-2", className)} {...props}>
      {children}
      {caption && <figcaption className="mt-3 max-w-(--measure) text-sm text-ink-muted">{caption}</figcaption>}
    </figure>
  );
}
