import { useLayoutEffect, useRef, useState } from "react";
import { cn, ease, motion } from "@/design-system";
import { useCurrentStep, usePlayback, useStepTransitionMs, vizMarkRing, type VizMark } from "@/visualization";
import type { DiagramEdge, DiagramFrame, DiagramNode, EdgeKind } from "../domain/diagram-frame";

interface Box {
  cx: number;
  cy: number;
  hw: number;
  hh: number;
}

const edgeStroke: Record<VizMark | "idle", string> = {
  idle: "stroke-ink-muted/50",
  focus: "stroke-viz-focus",
  change: "stroke-viz-change",
  settled: "stroke-viz-settled",
  accent: "stroke-viz-accent",
  dim: "stroke-ink-muted/20",
};

const edgeDash: Record<EdgeKind, string | undefined> = {
  uses: undefined,
  notifies: undefined,
  implements: "6 5",
  creates: "2 5",
};

/**
 * Draws a DiagramFrame: participants as boxes, relationships as lines, and the
 * step's message as a pill travelling along its edge (ease-in-out: on-screen move).
 */
export function ParticipantDiagram({ className }: { className?: string }) {
  const { frame } = useCurrentStep<DiagramFrame>();
  const index = usePlayback((s) => s.index);
  const ms = useStepTransitionMs();

  const stageRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef(new Map<string, HTMLDivElement>());
  const [boxes, setBoxes] = useState<Record<string, Box>>({});

  // Measure node boxes after layout, and again whenever the stage resizes.
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = () => {
      const origin = stage.getBoundingClientRect();
      const next: Record<string, Box> = {};
      nodeRefs.current.forEach((el, id) => {
        const r = el.getBoundingClientRect();
        next[id] = {
          cx: r.left - origin.left + r.width / 2,
          cy: r.top - origin.top + r.height / 2,
          hw: r.width / 2,
          hh: r.height / 2,
        };
      });
      setBoxes(next);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [frame.nodes]);

  const hidden = new Set(frame.hidden ?? []);
  const message = frame.message && frame.edges.find((e) => e.id === frame.message!.edge);
  const messagePath = message && endpoints(message, boxes, frame.message!.reverse);

  return (
    <div ref={stageRef} className={cn("relative h-80 w-full sm:h-96", className)} role="img" aria-label={describe(frame)}>
      <svg className="pointer-events-none absolute inset-0 size-full overflow-visible" aria-hidden>
        <defs>
          <marker id="dp-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill="context-stroke" />
          </marker>
          <marker id="dp-triangle" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="11" markerHeight="11" orient="auto">
            <path d="M1 1 L11 6 L1 11 z" className="fill-surface" stroke="context-stroke" strokeWidth="1.2" />
          </marker>
        </defs>
        {frame.edges.map((edge) => {
          const points = endpoints(edge, boxes);
          if (!points) return null;
          const mark = frame.marks[edge.id] ?? "idle";
          const isHidden = hidden.has(edge.from) || hidden.has(edge.to);
          return (
            <g key={edge.id} style={{ opacity: isHidden ? 0 : 1, transition: `opacity ${ms}ms ease` }}>
              <line
                x1={points.x1}
                y1={points.y1}
                x2={points.x2}
                y2={points.y2}
                strokeWidth={mark === "idle" || mark === "dim" ? 1.5 : 2.25}
                strokeDasharray={edgeDash[edge.kind]}
                markerEnd={edge.kind === "implements" ? "url(#dp-triangle)" : "url(#dp-arrow)"}
                className={edgeStroke[mark]}
                style={{ transition: `stroke ${ms}ms ease` }}
              />
              {edge.label && (
                <text
                  x={(points.x1 + points.x2) / 2}
                  y={(points.y1 + points.y2) / 2 - 8}
                  textAnchor="middle"
                  className="fill-ink-muted text-[11px] font-medium"
                >
                  {edge.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {frame.nodes.map((node) => (
        <NodeBox
          key={node.id}
          node={node}
          mark={frame.marks[node.id]}
          hidden={hidden.has(node.id)}
          ms={ms}
          ref={(el) => {
            if (el) nodeRefs.current.set(node.id, el);
            else nodeRefs.current.delete(node.id);
          }}
        />
      ))}

      {frame.message && messagePath && (
        <motion.div
          key={`${index}-${frame.message.edge}`}
          className="pointer-events-none absolute top-0 left-0 z-10"
          initial={{ x: messagePath.x1, y: messagePath.y1, opacity: 0 }}
          animate={{ x: messagePath.x2, y: messagePath.y2, opacity: 1 }}
          transition={{
            x: { duration: ms / 1000, ease: ease.inOut },
            y: { duration: ms / 1000, ease: ease.inOut },
            opacity: { duration: Math.min(ms, 150) / 1000, ease: "easeOut" },
          }}
        >
          <span className="block -translate-x-1/2 -translate-y-1/2 rounded-pill bg-viz-change px-2.5 py-1 font-mono text-[11px] font-semibold whitespace-nowrap text-on-viz shadow-md">
            {frame.message.label}
          </span>
        </motion.div>
      )}
    </div>
  );
}

interface NodeBoxProps {
  node: DiagramNode;
  mark?: VizMark;
  hidden: boolean;
  ms: number;
  ref: (el: HTMLDivElement | null) => void;
}

function NodeBox({ node, mark, hidden, ms, ref }: NodeBoxProps) {
  return (
    <div
      ref={ref}
      className="absolute"
      style={{ left: `${node.x}%`, top: `${node.y}%`, transform: "translate(-50%, -50%)" }}
    >
      <div
        className={cn(
          "min-w-28 rounded-control bg-surface px-3 py-2 text-center shadow-sm ring-2 ring-inset sm:min-w-36",
          vizMarkRing[mark ?? "idle"],
          node.kind === "client" && "bg-surface-raised",
        )}
        style={{
          opacity: hidden ? 0 : 1,
          transform: hidden ? "scale(0.95)" : "scale(1)",
          transition: `opacity ${ms}ms ease, transform ${ms}ms var(--ease-out), box-shadow ${ms}ms ease`,
        }}
      >
        {node.kind === "interface" && <p className="text-[11px] text-ink-muted italic">interface</p>}
        <p className={cn("text-sm font-semibold text-ink", node.kind === "object" && "underline underline-offset-3")}>
          {node.label}
        </p>
        {node.members && node.members.length > 0 && (
          <ul className="mt-1.5 border-t border-line pt-1.5 text-left font-mono text-[11px] leading-relaxed text-ink-soft">
            {node.members.map((member) => (
              <li key={member}>{member}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/** Where a line between two boxes leaves the first and enters the second. */
function endpoints(edge: DiagramEdge, boxes: Record<string, Box>, reverse = false) {
  const a = boxes[reverse ? edge.to : edge.from];
  const b = boxes[reverse ? edge.from : edge.to];
  if (!a || !b) return undefined;
  const dx = b.cx - a.cx;
  const dy = b.cy - a.cy;
  const gap = 6;
  const exit = (box: Box, sign: number) => {
    const t = Math.min(
      dx === 0 ? Infinity : box.hw / Math.abs(dx),
      dy === 0 ? Infinity : box.hh / Math.abs(dy),
    );
    const len = Math.hypot(dx, dy) || 1;
    return {
      x: box.cx + sign * (dx * t + (dx / len) * gap),
      y: box.cy + sign * (dy * t + (dy / len) * gap),
    };
  };
  const start = exit(a, 1);
  const end = exit(b, -1);
  return { x1: start.x, y1: start.y, x2: end.x, y2: end.y };
}

function describe(frame: DiagramFrame) {
  const nodes = frame.nodes.filter((n) => !frame.hidden?.includes(n.id)).map((n) => n.label);
  const msg = frame.message ? ` Message: ${frame.message.label}.` : "";
  return `Diagram with ${nodes.join(", ")}.${msg}`;
}
