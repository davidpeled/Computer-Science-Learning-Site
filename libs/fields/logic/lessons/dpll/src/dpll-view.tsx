import { CodeTrace, PlaybackControls, Stage, StepCaption, TreeViewStatic, useCurrentStep, VisualizerRoot, VizLegend } from "@cs/visualization";
import { TruthTableViewStatic } from "@cs/logic-shared";
import type { DpllFrame, DpllRun } from "./timeline";

/** The search tree beside the clauses, both from the current step. */
function DpllStage({ run }: { run: DpllRun }) {
  const { frame } = useCurrentStep<DpllFrame>();
  return (
    <div className="grid w-full items-center gap-6 md:grid-cols-[minmax(0,1fr)_auto]">
      <div className="flex flex-col gap-2">
        <span className="text-xs font-semibold text-ink-soft">Search tree</span>
        <TreeViewStatic shape={run.tree} frame={frame.tree} />
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-xs font-semibold text-ink-soft">Clauses C1 to C{run.table.rows}, top to bottom</span>
        <TruthTableViewStatic shape={run.table} frame={frame.clauses} />
      </div>
    </div>
  );
}

export interface DpllVisualizerProps {
  run: DpllRun;
  label: string;
  code?: { source: string; label: string };
}

/** DPLL's search tree and its clauses, with narration, controls and (optionally) synced code under them. */
export function DpllVisualizer({ run, label, code }: DpllVisualizerProps) {
  return (
    <VisualizerRoot timeline={run.timeline} label={label}>
      <div className="flex flex-col gap-4">
        <Stage className="flex items-center">
          <DpllStage run={run} />
        </Stage>
        <StepCaption />
        {code && <CodeTrace code={code.source} lang="typescript" label={code.label} />}
      </div>
      <PlaybackControls />
      <VizLegend />
    </VisualizerRoot>
  );
}
