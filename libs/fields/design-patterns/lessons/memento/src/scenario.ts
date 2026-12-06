import { createRecorder, diagramFrame, type DiagramFrame, type Timeline } from "@cs/visualization";
import { lineOf, type PatternProfile } from "@cs/design-patterns-shared";
import source from "./photo-editor.ts?raw";

export const profile: PatternProfile = {
  intent: "Capture an object's state in a snapshot that others can keep and hand back later, without exposing or depending on what is inside.",
  problem:
    "A photo editor needs Undo. The history could copy the editor's fields itself, but then it must know every field, and the editor's private state is no longer private. Add a field to the editor and Undo silently forgets it.",
  solution:
    "Let the editor make its own snapshots: save() returns a frozen copy of its state, and restore() puts one back. A History keeps the snapshots in a stack and never looks inside them. Undo is: pop the last snapshot and give it back to the editor.",
  participants: [
    { name: "Originator (PhotoEditor)", role: "Owns the state. Creates snapshots of it and restores from them." },
    { name: "Memento (Snapshot)", role: "An unchangeable copy of the originator's state at one moment, with a label for people." },
    { name: "Caretaker (History)", role: "Stores snapshots and returns them on request. It never reads or changes what is inside." },
    { name: "Client (the app's toolbar)", role: "Decides when to save (before each change) and when to restore (Undo)." },
  ],
  useWhen: [
    "You need undo, checkpoints, drafts or rollback, and the state is easier to copy than each change is to reverse.",
    "Outside code must keep an object's state without being allowed to depend on its fields.",
  ],
  avoidWhen: [
    "The state is large and changes are small. A full copy per step costs memory; recording each change as a Command (with an undo) is lighter.",
    "The state includes things that cannot be copied back, such as an open connection or a sent email.",
  ],
  related: ["command", "prototype", "state"],
};

const LINES = {
  state: lineOf(source, 'private state: PhotoState = { brightness: 0, filter: "none" }'),
  apply: [lineOf(source, "apply(change: Partial<PhotoState>)"), lineOf(source, "this.state = { ...this.state, ...change }")],
  save: [lineOf(source, "save(label: string): Snapshot"), lineOf(source, "return new Snapshot(label, Object.freeze")],
  snapshot: [lineOf(source, "export class Snapshot"), lineOf(source, "readonly state: Readonly<PhotoState>")],
  push: [lineOf(source, "push(snapshot: Snapshot)"), lineOf(source, "this.stack.push(snapshot)")],
  pop: [lineOf(source, "pop(): Snapshot | undefined"), lineOf(source, "return this.stack.pop()")],
  restore: [lineOf(source, "restore(snapshot: Snapshot)"), lineOf(source, "this.state = { ...snapshot.state }")],
  caretaker: lineOf(source, "export class History"),
};

export function record(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "app", label: "Toolbar", kind: "client", x: 9, y: 50, members: ["edit, then Undo"] },
      { id: "editor", label: "PhotoEditor", kind: "class", x: 40, y: 20, members: ["brightness 0", "filter none"] },
      { id: "history", label: "History", kind: "class", x: 40, y: 82, members: ["0 snapshots"] },
      { id: "s1", label: "before brighten", kind: "object", x: 86, y: 24, members: ["brightness 0, none"] },
      { id: "s2", label: "before sepia", kind: "object", x: 86, y: 76, members: ["brightness 30, none"] },
    ],
    [
      { id: "app-editor", from: "app", to: "editor", kind: "uses" },
      { id: "app-history", from: "app", to: "history", kind: "uses" },
      { id: "editor-s1", from: "editor", to: "s1", kind: "creates" },
      { id: "editor-s2", from: "editor", to: "s2", kind: "creates" },
      { id: "history-s1", from: "history", to: "s1", kind: "uses" },
      { id: "history-s2", from: "history", to: "s2", kind: "uses" },
    ],
  );
  const node = (id: string) => frame.nodes.find((n) => n.id === id)!;
  const editor = node("editor");
  const history = node("history");

  frame.hidden = ["s1", "s2"];
  frame.marks = { editor: "focus", history: "dim" };
  rec.step(frame, "A photo editor with private state: brightness 0, no filter. The user wants to experiment and undo freely.", LINES.state);

  frame.hidden = ["s2", "history-s1"];
  frame.marks = { app: "focus", "app-editor": "focus", editor: "focus", "editor-s1": "change", s1: "change" };
  frame.message = { edge: "app-editor", label: 'save("before brighten")' };
  rec.step(frame, "Before changing anything, the toolbar asks the editor for a snapshot. The editor copies its own state and freezes the copy: nobody can alter it later.", [...LINES.save, ...LINES.snapshot]);

  history.members = ["1 snapshot"];
  frame.hidden = ["s2"];
  frame.marks = { app: "focus", "app-history": "focus", history: "change", "history-s1": "change", s1: "settled", editor: "settled" };
  frame.message = { edge: "app-history", label: "push(snapshot)" };
  rec.step(frame, "The snapshot goes onto the History stack. History just keeps it; it never reads the brightness or the filter.", LINES.push);

  editor.members = ["brightness 30", "filter none"];
  frame.marks = { app: "focus", "app-editor": "focus", editor: "change", history: "settled", s1: "settled", "history-s1": "settled" };
  frame.message = { edge: "app-editor", label: "apply({ brightness: 30 })" };
  rec.step(frame, "Now the edit: brightness up to 30.", LINES.apply);

  history.members = ["2 snapshots"];
  frame.hidden = [];
  frame.marks = { app: "focus", editor: "focus", "editor-s2": "change", s2: "change", "history-s2": "change", history: "change", s1: "settled", "history-s1": "settled" };
  frame.message = { edge: "app-history", label: "push(save(...))" };
  rec.step(frame, "Before the next edit, the same two moves: save a snapshot (brightness 30, no filter) and push it.", [...LINES.save, ...LINES.push]);

  editor.members = ["brightness 30", "filter sepia"];
  frame.marks = { app: "focus", "app-editor": "focus", editor: "change", history: "settled", s1: "settled", s2: "settled", "history-s1": "settled", "history-s2": "settled" };
  frame.message = { edge: "app-editor", label: 'apply({ filter: "sepia" })' };
  rec.step(frame, "The user tries a sepia filter, and does not like it.", LINES.apply);

  history.members = ["1 snapshot"];
  frame.marks = { app: "focus", "app-history": "focus", history: "change", "history-s2": "focus", s2: "focus", s1: "settled", "history-s1": "settled" };
  frame.message = { edge: "app-history", label: "pop()" };
  rec.step(frame, "Undo. The toolbar pops the latest snapshot off the History stack: \"before sepia\".", LINES.pop);

  editor.members = ["brightness 30", "filter none"];
  frame.hidden = ["history-s2"];
  frame.marks = { app: "focus", "app-editor": "focus", editor: "change", s2: "dim", s1: "settled", history: "settled", "history-s1": "settled" };
  frame.message = { edge: "app-editor", label: "restore(snapshot)" };
  rec.step(frame, "It hands the snapshot back to the editor, which copies it into its own state: brightness 30, no filter. Exactly the moment before sepia.", LINES.restore);

  frame.marks = { editor: "accent", s1: "accent", history: "settled", app: "settled", s2: "dim" };
  frame.message = undefined;
  rec.step(
    frame,
    "Only the editor ever read or wrote its own fields, so a new field is saved automatically. The cost: every snapshot is a full copy, which adds up for big images and long histories.",
    [...LINES.save, ...LINES.restore],
  );

  return rec.done();
}
