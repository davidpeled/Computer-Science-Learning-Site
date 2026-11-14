import type { CodeLanguage } from "@cs/design-system";
import { CodeTrace, PlaybackControls, Stage, StepCaption, VisualizerRoot, VizLegend, type Timeline } from "@cs/visualization";
import type { ArrayFrame } from "../domain/array-frame";
import { ArrayBars } from "./array-bars";

export interface ArrayVisualizerProps {
  timeline: Timeline<ArrayFrame>;
  label: string;
  /** Optional code that follows along; steps point at its lines. */
  code?: { source: string; lang?: CodeLanguage; label?: string };
}

/**
 * The standard list visualization for algorithm lessons: bars, narration,
 * controls and (optionally) synced code, laid out side by side on wide screens.
 */
export function ArrayVisualizer({ timeline, label, code }: ArrayVisualizerProps) {
  return (
    <VisualizerRoot timeline={timeline} label={label}>
      <div className={code ? "grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]" : undefined}>
        <div className="flex flex-col gap-4">
          <Stage>
            <ArrayBars className={timeline[0]?.frame.view === "bubbles" ? "h-52 sm:h-60" : "h-64 sm:h-72"} />
          </Stage>
          <StepCaption />
        </div>
        {code && <CodeTrace code={code.source} lang={code.lang} label={code.label} className="self-start" />}
      </div>
      <PlaybackControls />
      <VizLegend />
    </VisualizerRoot>
  );
}
