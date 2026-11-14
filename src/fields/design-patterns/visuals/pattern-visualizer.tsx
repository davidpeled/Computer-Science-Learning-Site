import type { CodeLanguage } from "@/design-system";
import { CodeTrace, PlaybackControls, Stage, StepCaption, VisualizerRoot, VizLegend, type Timeline } from "@/visualization";
import type { DiagramFrame } from "../domain/diagram-frame";
import { ParticipantDiagram } from "./participant-diagram";

export interface PatternVisualizerProps {
  timeline: Timeline<DiagramFrame>;
  label: string;
  /** Optional code that follows along; steps point at its lines. */
  code?: { source: string; lang?: CodeLanguage; label?: string };
}

/** The standard scenario player for pattern lessons: diagram, narration, controls, code. */
export function PatternVisualizer({ timeline, label, code }: PatternVisualizerProps) {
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
