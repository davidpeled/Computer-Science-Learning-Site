import type { CodeLanguage } from "@cs/design-system";
import type { Timeline } from "../engine/timeline";
import { VisualizerRoot } from "../react/context";
import { CodeTrace, PlaybackControls, Stage, StepCaption, VizLegend } from "../react/parts";
import type { TreeFrame, TreeShape } from "./tree-frame";
import { TreeView } from "./tree-view";

export interface TreeVisualizerProps {
  shape: TreeShape;
  timeline: Timeline<TreeFrame>;
  label: string;
  /** Title of the strip of visited nodes under the tree. Leave out when the lesson visits nothing. */
  strip?: string;
  code?: { source: string; lang?: CodeLanguage; label?: string };
}

/** A tree, with narration, controls and (optionally) synced code. */
export function TreeVisualizer({ shape, timeline, label, strip, code }: TreeVisualizerProps) {
  return (
    <VisualizerRoot timeline={timeline} label={label}>
      <div className={code ? "grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]" : undefined}>
        <div className="flex flex-col gap-4">
          <Stage className="flex items-center">
            <TreeView shape={shape} strip={strip} />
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
