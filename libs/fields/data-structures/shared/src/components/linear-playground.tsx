import { useState } from "react";
import { Button, Panel } from "@cs/design-system";
import { Stage } from "@cs/visualization";
import { applyAction, linearFrame, type LinearAction, type LinearKind } from "../domain/linear-frame";
import { QueueViewStatic } from "../visuals/queue-view";
import { StackViewStatic } from "../visuals/stack-view";

const WORDS = {
  stack: { add: "push", remove: "pop", where: "top", emptyNote: "The stack is empty, so there is nothing to pop.", doneNote: "Every pancake has been pushed." },
  queue: { add: "enqueue", remove: "dequeue", where: "front", emptyNote: "The line is empty, so there is nobody to serve.", doneNote: "Everyone has already arrived." },
} as const;

/**
 * The lesson's own stack or queue, driven by buttons. It uses the same frame and the same
 * pure operations as the recorded timeline, so what you do here is what the lesson showed.
 * Nothing in the controls animates: taps are high-frequency. The items do, through the view.
 */
export function LinearPlayground({ kind, labels }: { kind: LinearKind; labels: readonly string[] }) {
  const words = WORDS[kind];
  const [state, setState] = useState(() => ({ frame: linearFrame(labels), note: "" }));
  const { frame } = state;

  function run(action: LinearAction) {
    const { frame: next, item } = applyAction(frame, kind, action);
    const note =
      action === "add"
        ? item ? `${words.add}("${item.label}")` : words.doneNote
        : action === "remove"
          ? item ? `${words.remove}() returned "${item.label}"` : words.emptyNote
          : item ? `peek() looked at "${item.label}" and left it ${kind === "stack" ? "on the stack" : "in the line"}` : words.emptyNote;
    setState({ frame: next, note });
  }

  const View = kind === "stack" ? StackViewStatic : QueueViewStatic;

  return (
    <Panel className="p-5 sm:p-6">
      <Stage className="flex items-center">
        <View frame={frame} />
      </Stage>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button intent="accent" onClick={() => run("add")} disabled={frame.waiting.length === 0}>
          {words.add}()
        </Button>
        <Button onClick={() => run("remove")}>{words.remove}()</Button>
        <Button onClick={() => run("peek")}>peek()</Button>
        <Button intent="ghost" onClick={() => setState({ frame: linearFrame(labels), note: "" })}>
          Reset
        </Button>
      </div>
      <p aria-live="polite" className="mt-3 min-h-6 font-mono text-xs text-ink-soft">
        {state.note || `Try ${words.add}() and ${words.remove}(). Watch which item ${words.remove}() picks.`}
      </p>
    </Panel>
  );
}
