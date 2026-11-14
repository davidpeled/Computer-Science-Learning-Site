import { useState } from "react";
import { Panel } from "@cs/design-system";
import { Stage, type VizMark } from "@cs/visualization";
import { describeNode, pathTo, subtreeIds, treeFrame, type NodeFacts, type TreeFrame, type TreeShape } from "../domain/tree-frame";
import { TreeViewStatic } from "../visuals/tree-view";

/** Selected node `focus`, the way up to the root `accent`, everything below it `settled`. */
export function selectionFrame(shape: TreeShape, id: string | null): TreeFrame {
  if (!id) return treeFrame();
  const marks: Record<string, VizMark> = {};
  for (const below of subtreeIds(shape, id)) marks[below] = "settled";
  for (const above of pathTo(shape, id)) marks[above] = "accent";
  marks[id] = "focus";
  return treeFrame({ marks });
}

const LIST = (labels: string[]) => (labels.length ? labels.join(", ") : "none");

function factRows(kind: TreeShape["kind"], facts: NodeFacts): [string, string][] {
  const role = facts.role === "root" ? "the root" : facts.role === "leaf" ? "a leaf" : "an inner node";
  return [
    ["Role", role],
    ["Parent", facts.parent ?? "none, it is the root"],
    kind === "binary-tree" ? ["Left · right", `${facts.left ?? "empty"} · ${facts.right ?? "empty"}`] : ["Children", LIST(facts.children)],
    ["Depth", `${facts.depth} (steps down from the root)`],
    ["Height", `${facts.height} (steps down to its deepest leaf)`],
    ["Subtree", `${facts.size} ${facts.size === 1 ? "node" : "nodes"}`],
    ["Path from root", facts.path.join(" → ")],
  ];
}

const KEY = [
  ["bg-viz-focus", "the node you picked"],
  ["bg-viz-accent", "its path up to the root"],
  ["bg-viz-settled", "its subtree"],
] as const;

/**
 * Pick any node of a tree and see what it is: its parent, children, depth, height and subtree.
 * Uses the same shape and the same pure functions as the recorded timelines.
 * Nothing here animates besides the node colors: picking a node is a high-frequency tap.
 */
export function TreePlayground({ shape, initial = null }: { shape: TreeShape; initial?: string | null }) {
  const [selected, setSelected] = useState<string | null>(initial);
  const facts = selected ? describeNode(shape, selected) : null;

  return (
    <Panel className="p-5 sm:p-6">
      <Stage className="flex items-center">
        <TreeViewStatic shape={shape} frame={selectionFrame(shape, selected)} onSelect={setSelected} />
      </Stage>
      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-soft">
        {KEY.map(([swatch, text]) => (
          <li key={text} className="flex items-center gap-1.5">
            <span aria-hidden className={`size-2.5 rounded-full ${swatch}`} />
            {text}
          </li>
        ))}
      </ul>
      <div aria-live="polite" className="mt-4 min-h-24">
        {facts ? (
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
            <dt className="font-semibold text-ink">Node</dt>
            <dd className="font-mono text-ink">{facts.label}</dd>
            {factRows(shape.kind, facts).map(([name, value]) => (
              <div key={name} className="contents">
                <dt className="text-ink-soft">{name}</dt>
                <dd className="text-ink">{value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="text-sm text-ink-soft">Click any node to see where it sits in the tree.</p>
        )}
      </div>
    </Panel>
  );
}
