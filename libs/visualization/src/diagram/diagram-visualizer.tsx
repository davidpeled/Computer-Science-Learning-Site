import type { CodeLanguage } from "@cs/design-system";
import type { Timeline } from "../engine/timeline";
import { VisualizerRoot } from "../react/context";
import { CodeTrace, PlaybackControls, Stage, StepCaption, VizLegend } from "../react/parts";
import type { DiagramFrame } from "./diagram-frame";
import { ParticipantDiagram } from "./participant-diagram";

export interface DiagramVisualizerProps {
  timeline: Timeline<DiagramFrame>;
  label: string;
  /** Optional code that follows along; steps point at its lines. */
  code?: { source: string; lang?: CodeLanguage; label?: string };
}

/** The standard scenario player for diagram lessons: diagram, narration, controls, code. */
export function DiagramVisualizer({ timeline, label, code }: DiagramVisualizerProps) {
  return (
    <VisualizerRoot timeline={timeline} label={label}>
      <Stage className="p-4 sm:p-6">
        <ParticipantDiagram />
      </Stage>
      <StepCaption />
      <PlaybackControls />
      <VizLegend />
      {code && <CodeTrace code={code.source} lang={code.lang} label={code.label} className="mt-2" />}
    </VisualizerRoot>
  );
}
