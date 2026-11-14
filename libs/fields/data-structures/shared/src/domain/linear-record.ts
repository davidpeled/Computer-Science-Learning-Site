import type { Recorder } from "@cs/visualization";
import { applyAction, type LinearAction, type LinearFrame, type LinearItem, type LinearKind } from "./linear-frame";

/**
 * Perform one operation on `frame` (in place) and record it as a step. The caption is built from the
 * item's label, so a scenario states its sentences once and the data comes from the operation.
 * Throws if the operation had nothing to act on: a scenario must not describe something that did not happen.
 */
export function recordAction(
  rec: Recorder<LinearFrame>,
  frame: LinearFrame,
  kind: LinearKind,
  action: LinearAction,
  caption: (label: string) => string,
  lines: readonly number[],
): LinearItem {
  const { frame: next, item } = applyAction(frame, kind, action);
  if (!item) throw new Error(`Cannot ${action} on this frame: nothing to act on.`);
  Object.assign(frame, next);
  rec.step(frame, caption(item.label), lines);
  return item;
}
