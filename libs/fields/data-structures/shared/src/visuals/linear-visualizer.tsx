import type { CodeLanguage } from "@cs/design-system";
import { CodeTrace, PlaybackControls, Stage, StepCaption, VisualizerRoot, VizLegend, type Timeline } from "@cs/visualization";
import type { LinearFrame, LinearKind } from "../domain/linear-frame";
import { QueueView } from "./queue-view";
import { StackView } from "./stack-view";

export interface LinearVisualizerProps {
  kind: LinearKind;
  timeline: Timeline<LinearFrame>;
  label: string;
  code?: { source: string; lang?: CodeLanguage; label?: string };
}

/** A stack of pancakes or a line of people, with narration, controls and (optionally) synced code. */
export function LinearVisualizer({ kind, timeline, label, code }: LinearVisualizerProps) {
  return (
    <VisualizerRoot timeline={timeline} label={label}>
      <div className={code ? "grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]" : undefined}>
        <div className="flex flex-col gap-4">
          <Stage className="flex items-center">{kind === "stack" ? <StackView /> : <QueueView />}</Stage>
          <StepCaption />
        </div>
        {code && <CodeTrace code={code.source} lang={code.lang} label={code.label} className="self-start" />}
      </div>
      <PlaybackControls />
      <VizLegend />
    </VisualizerRoot>
  );
}
