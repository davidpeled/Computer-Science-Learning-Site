import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, type HTMLAttributes } from "react";
import {
  Button,
  CodeBlock,
  Scrubber,
  Segmented,
  Tooltip,
  TooltipGroup,
  cn,
  useHighlightedCode,
  type CodeLanguage,
} from "@cs/design-system";
import { SPEEDS, type Speed } from "../engine/playback";
import { linesOf } from "../engine/timeline";
import { useCurrentStep, usePlayback } from "./context";

/* ─────────────────────────────── Stage ─────────────────────────────── */

/**
 * The canvas a renderer draws into. A quiet sunken surface with the stage
 * radius — the largest radius in the system, because it is the focal object.
 */
export function Stage({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "relative isolate overflow-hidden rounded-stage bg-surface-sunken",
        "min-h-64 p-5 sm:min-h-80 sm:p-8",
        className,
      )}
      {...props}
    />
  );
}

/* ───────────────────────────── Caption ─────────────────────────────── */

/**
 * Narrates the current step. Changes on every step, so it swaps instantly —
 * animating high-frequency text would only slow reading down. Pass `live={false}` for
 * decorative loops, so screen readers are not interrupted every step.
 */
export function StepCaption({ className, live = true }: { className?: string; live?: boolean }) {
  const step = useCurrentStep();
  return (
    <p aria-live={live ? "polite" : undefined} className={cn("min-h-[3.2em] max-w-(--measure) text-base leading-relaxed text-ink", className)}>
      {step?.caption}
    </p>
  );
}

/* ──────────────────────────── Controls ─────────────────────────────── */

const speedOptions = SPEEDS.map((value) => ({ value, label: `${value}×` }));

export function PlaybackControls({ className }: { className?: string }) {
  const playing = usePlayback((s) => s.playing);
  const index = usePlayback((s) => s.index);
  const length = usePlayback((s) => s.length);
  const speed = usePlayback((s) => s.speed);
  const restart = usePlayback((s) => s.restart);
  const prev = usePlayback((s) => s.prev);
  const next = usePlayback((s) => s.next);
  const toggle = usePlayback((s) => s.toggle);
  const seek = usePlayback((s) => s.seek);
  const setSpeed = usePlayback((s) => s.setSpeed);

  const iconSwap = "absolute inset-0 m-auto transition-[opacity,filter,transform] duration-150 ease-out";

  return (
    <TooltipGroup>
      <div className={cn("flex flex-wrap items-center gap-x-4 gap-y-2", className)}>
        <div className="flex items-center gap-1">
          <Tooltip content="Restart">
            <Button intent="ghost" size="icon-sm" onClick={restart} aria-label="Restart" disabled={index === 0}>
              <RotateCcw aria-hidden />
            </Button>
          </Tooltip>
          <Tooltip content="Previous step (←)">
            <Button intent="ghost" size="icon-sm" onClick={prev} aria-label="Previous step" disabled={index === 0}>
              <ChevronLeft aria-hidden />
            </Button>
          </Tooltip>
          <Button
            intent="accent"
            size="icon"
            onClick={toggle}
            aria-label={playing ? "Pause" : "Play"}
            aria-keyshortcuts="Space"
            className="rounded-pill"
          >
            <span className="relative size-[1.1em]">
              <Play aria-hidden className={cn(iconSwap, "translate-x-px fill-current", playing && "scale-75 opacity-0 blur-[2px]")} />
              <Pause aria-hidden className={cn(iconSwap, "fill-current", !playing && "scale-75 opacity-0 blur-[2px]")} />
            </span>
          </Button>
          <Tooltip content="Next step (→)">
            <Button
              intent="ghost"
              size="icon-sm"
              onClick={next}
              aria-label="Next step"
              disabled={index >= length - 1}
            >
              <ChevronRight aria-hidden />
            </Button>
          </Tooltip>
        </div>

        <div className="flex min-w-48 flex-1 items-center gap-3">
          <Scrubber value={index} max={length - 1} onValueChange={seek} aria-label="Step" />
          <span className="tabular shrink-0 text-xs font-medium text-ink-muted">
            {index + 1} / {length}
          </span>
        </div>

        <Segmented<Speed> aria-label="Playback speed" options={speedOptions} value={speed} onValueChange={setSpeed} />
      </div>
    </TooltipGroup>
  );
}

/** For decorative loops: a visible way to stop the motion (WCAG 2.2.2). */
export function PauseToggle({ className }: { className?: string }) {
  const playing = usePlayback((s) => s.playing);
  const toggle = usePlayback((s) => s.toggle);
  const Icon = playing ? Pause : Play;
  return (
    <Button intent="ghost" size="sm" onClick={toggle} className={className}>
      <Icon aria-hidden className="fill-current" />
      {playing ? "Pause animation" : "Play animation"}
    </Button>
  );
}

/* ──────────────────────────── CodeTrace ────────────────────────────── */

export interface CodeTraceProps {
  /** Source code; highlighted in the browser. */
  code: string;
  lang?: CodeLanguage;
  label?: string;
  className?: string;
}

/** Code that follows the visualization: lines named by the current step light up. */
export function CodeTrace({ code, lang = "typescript", label, className }: CodeTraceProps) {
  const ref = useRef<HTMLDivElement>(null);
  const step = useCurrentStep();
  const active = linesOf(step).join(",");
  const html = useHighlightedCode(code, lang);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const wanted = new Set(active ? active.split(",") : []);
    root.querySelectorAll<HTMLElement>(".line[data-line]").forEach((line) => {
      line.dataset.active = String(wanted.has(line.dataset.line ?? ""));
    });
  }, [active, html]);

  return <CodeBlock ref={ref} code={code} lang={lang} label={label} className={className} />;
}

/* ───────────────────────────── Legend ──────────────────────────────── */

const legend = [
  { key: "focus", label: "Looking at", swatch: "bg-viz-focus" },
  { key: "change", label: "Changing", swatch: "bg-viz-change" },
  { key: "settled", label: "Done", swatch: "bg-viz-settled" },
] as const;

/** The color language shared by every visualization on the site. */
export function VizLegend({ className }: { className?: string }) {
  return (
    <ul className={cn("flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted", className)}>
      {legend.map((item) => (
        <li key={item.key} className="flex items-center gap-1.5">
          <span aria-hidden className={cn("size-2.5 rounded-[3px]", item.swatch)} />
          {item.label}
        </li>
      ))}
    </ul>
  );
}
