import type { CodeLanguage } from "@cs/design-system";
import { CodeTrace, PlaybackControls, Stage, StepCaption, VisualizerRoot, VizLegend, type Timeline } from "@cs/visualization";
import type { BucketFrame } from "../domain/bucket-frame";
import { BucketView } from "./bucket-view";

export interface BucketVisualizerProps {
  timeline: Timeline<BucketFrame>;
  label: string;
  code?: { source: string; lang?: CodeLanguage; label?: string };
}

/** Buckets, narration, controls and (optionally) synced code, laid out like ArrayVisualizer. */
export function BucketVisualizer({ timeline, label, code }: BucketVisualizerProps) {
  return (
    <VisualizerRoot timeline={timeline} label={label}>
      <div className={code ? "grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]" : undefined}>
        <div className="flex flex-col gap-4">
          <Stage>
            <BucketView />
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
