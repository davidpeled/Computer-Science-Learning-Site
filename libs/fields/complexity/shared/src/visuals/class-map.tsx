import { useMemo } from "react";
import { cn, type CodeLanguage } from "@cs/design-system";
import {
  CodeTrace,
  PlaybackControls,
  Stage,
  StepCaption,
  VisualizerRoot,
  VizLegend,
  useCurrentStep,
  useStepTransitionMs,
  type Timeline,
  type VizMark,
} from "@cs/visualization";
import { describeClassMap, type ClassMap, type ClassMapFrame } from "../domain/class-map-frame";
import { classMapArrow, classMapLayout } from "./class-map-layout";

/** Tailwind needs literal class names, so every mark's classes are spelled out. */
const BOX: Record<VizMark | "idle", string> = {
  idle: "fill-surface/40 stroke-line-strong",
  focus: "fill-viz-focus/15 stroke-viz-focus",
  change: "fill-viz-change/15 stroke-viz-change",
  settled: "fill-viz-settled/15 stroke-viz-settled",
  accent: "fill-viz-accent/15 stroke-viz-accent",
  dim: "fill-transparent stroke-line",
};
const BOX_LABEL: Record<VizMark | "idle", string> = {
  idle: "fill-ink-soft",
  focus: "fill-ink",
  change: "fill-ink",
  settled: "fill-ink",
  accent: "fill-accent",
  dim: "fill-ink-muted",
};
const CHIP: Record<VizMark | "idle", string> = {
  idle: "fill-surface stroke-line-strong",
  focus: "fill-viz-focus stroke-viz-focus",
  change: "fill-viz-change stroke-viz-change",
  settled: "fill-viz-settled stroke-viz-settled",
  accent: "fill-viz-accent stroke-viz-accent",
  dim: "fill-surface stroke-line",
};
const CHIP_TEXT: Record<VizMark | "idle", string> = {
  idle: "fill-ink",
  focus: "fill-on-viz",
  change: "fill-on-viz",
  settled: "fill-on-viz",
  accent: "fill-accent-ink",
  dim: "fill-ink-muted",
};
const ARROW: Record<VizMark | "idle", string> = {
  idle: "stroke-ink-soft fill-ink-soft",
  focus: "stroke-viz-focus fill-viz-focus",
  change: "stroke-viz-change fill-viz-change",
  settled: "stroke-viz-settled fill-viz-settled",
  accent: "stroke-viz-accent fill-viz-accent",
  dim: "stroke-ink-muted/40 fill-ink-muted/40",
};

export interface ClassMapViewProps {
  map: ClassMap;
  className?: string;
}

/** Stateless view, usable outside a <VisualizerRoot> (a static figure). Nothing moves: a step only fades and colors. */
export function ClassMapViewStatic({ map, frame, className }: ClassMapViewProps & { frame: ClassMapFrame }) {
  const ms = useStepTransitionMs();
  const layout = useMemo(() => classMapLayout(map.problems), [map]);
  const hidden = new Set(frame.hidden);
  const fade = { transition: `opacity ${ms}ms ease, fill ${ms}ms ease, stroke ${ms}ms ease` };
  const chips = new Map(layout.chips.map((chip) => [chip.id, chip]));

  return (
    // The map needs about 36rem to stay legible, so narrow screens scroll it sideways.
    <div className={cn("w-full overflow-x-auto", className)}>
      <svg
        role="img"
        aria-label={describeClassMap(map, frame)}
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        className="mx-auto h-auto w-full min-w-[36rem] max-w-3xl"
      >
        {layout.boxes.map((box) => {
          const mark = frame.marks[box.id];
          return (
            <g key={box.id} style={{ ...fade, opacity: hidden.has(box.id) ? 0 : mark === "dim" ? 0.45 : 1 }}>
              <rect
                x={box.x}
                y={box.y}
                width={box.w}
                height={box.h}
                rx={10}
                className={cn(BOX[mark ?? "idle"], box.dashed && !mark && "fill-transparent")}
                strokeWidth={mark && mark !== "dim" ? 2.5 : 1.25}
                strokeDasharray={box.dashed ? "6 4" : undefined}
                style={fade}
              />
              <text
                x={box.labelX}
                y={box.labelY}
                textAnchor={box.anchor}
                className={cn("text-[11px] font-semibold", BOX_LABEL[mark ?? "idle"])}
                style={fade}
              >
                {box.label}
              </text>
            </g>
          );
        })}
        <text
          x={layout.beyond.x}
          y={layout.beyond.y}
          className="fill-ink-muted text-[10px] font-semibold"
          style={{ ...fade, opacity: hidden.has("nphard") ? 0 : 1 }}
        >
          Undecidable
        </text>

        {frame.arrows.map((arrow) => {
          const from = chips.get(arrow.from);
          const to = chips.get(arrow.to);
          if (!from || !to) return null;
          const path = classMapArrow(from, to);
          return (
            <g key={`${arrow.from}>${arrow.to}`} className={ARROW[arrow.mark ?? "idle"]} style={fade}>
              <line x1={path.x1} y1={path.y1} x2={path.x2} y2={path.y2} strokeWidth={2} strokeLinecap="round" />
              <polygon points={path.head} strokeWidth={1} strokeLinejoin="round" />
            </g>
          );
        })}

        {layout.chips.map((chip) => {
          const mark = frame.marks[chip.id];
          return (
            <g key={chip.id} style={{ ...fade, opacity: hidden.has(chip.id) ? 0 : 1 }}>
              <rect
                x={chip.x - chip.w / 2}
                y={chip.y - chip.h / 2}
                width={chip.w}
                height={chip.h}
                rx={chip.h / 2}
                className={CHIP[mark ?? "idle"]}
                strokeWidth={1.25}
                style={fade}
              />
              <text
                x={chip.x}
                y={chip.y + 3.8}
                textAnchor="middle"
                className={cn("text-[11px] font-semibold", CHIP_TEXT[mark ?? "idle"])}
                style={fade}
              >
                {chip.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/** The current step's map. */
export function ClassMapView({ map, className }: ClassMapViewProps) {
  const { frame } = useCurrentStep<ClassMapFrame>();
  return <ClassMapViewStatic map={map} frame={frame} className={className} />;
}

export interface ClassMapVisualizerProps {
  map: ClassMap;
  timeline: Timeline<ClassMapFrame>;
  label: string;
  code?: { source: string; lang?: CodeLanguage; label?: string };
}

/** The class map with narration, controls and (optionally) synced code under it. */
export function ClassMapVisualizer({ map, timeline, label, code }: ClassMapVisualizerProps) {
  return (
    <VisualizerRoot timeline={timeline} label={label}>
      <Stage className="flex items-center">
        <ClassMapView map={map} />
      </Stage>
      <div className={code ? "grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]" : undefined}>
        <StepCaption />
        {code && <CodeTrace code={code.source} lang={code.lang} label={code.label} />}
      </div>
      <PlaybackControls />
      <VizLegend />
    </VisualizerRoot>
  );
}
