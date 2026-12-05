import type { CodeLanguage } from "@cs/design-system";
import type { Timeline } from "../engine/timeline";
import { VisualizerRoot } from "../react/context";
import { CodeTrace, PlaybackControls, Stage, StepCaption, VizLegend } from "../react/parts";
import type { GraphFrame, GraphShape } from "./graph-frame";
import { GraphView } from "./graph-view";

export interface GraphVisualizerProps {
  shape: GraphShape;
  timeline: Timeline<GraphFrame>;
  label: string;
  /** Title of the strip of finished nodes under the graph. */
  strip?: string;
  code?: { source: string; lang?: CodeLanguage; label?: string };
}

/** A weighted graph, with narration, controls and (optionally) synced code. */
export function GraphVisualizer({ shape, timeline, label, strip, code }: GraphVisualizerProps) {
  return (
    <VisualizerRoot timeline={timeline} label={label}>
      <div className={code ? "grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]" : undefined}>
        <div className="flex flex-col gap-4">
          <Stage className="flex items-center">
            <GraphView shape={shape} strip={strip} />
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
