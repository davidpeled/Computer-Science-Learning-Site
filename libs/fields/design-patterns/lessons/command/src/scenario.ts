import { createRecorder, diagramFrame, type DiagramFrame, type DiagramNode, type Timeline } from "@cs/visualization";
import { lineOf, type PatternProfile } from "@cs/design-patterns-shared";
import source from "./editor.ts?raw";

export const profile: PatternProfile = {
  intent: "Wrap an action in an object, so it can be run later, stored in a list, sent elsewhere, and undone.",
  problem:
    "A text editor's buttons call the document directly: insert here, delete there. Then someone asks for undo. A method call leaves nothing behind, so the editor has no record of what happened or how to reverse it, and every button would need its own undo logic.",
  solution:
    "Make each action an object with execute() and undo(). It remembers what it needs, such as the position, the text and whatever it deleted. A History runs commands and keeps them on a stack, so undo is popping the last one and asking it to reverse itself.",
  participants: [
    { name: "Command", role: "The interface: execute() and undo(). Everything that runs commands knows only this." },
    { name: "Concrete commands (InsertText, DeleteText)", role: "Each holds what one action needs, and calls the receiver to do and to undo it." },
    { name: "Receiver (TextDocument)", role: "The object that really changes. It has no idea commands exist." },
    { name: "Invoker (History)", role: "Runs commands and keeps them, here on a stack for undo. It never knows what a command does." },
    { name: "Client (the toolbar)", role: "Creates the right command with its details and hands it to the invoker." },
  ],
  useWhen: [
    "You need undo and redo, a history, or an audit log of what was done.",
    "Actions should be queued, scheduled, retried or sent to another process.",
    "The same action is triggered from several places (a button, a shortcut, a menu) and you want it written once.",
  ],
  avoidWhen: [
    "Nothing needs to be stored, delayed or undone. A plain function call is simpler.",
    "Undo cannot be written for the action (sending an email). A command does not make it reversible.",
  ],
  related: ["state", "strategy"],
};

const LINES = {
  command: [lineOf(source, "export interface Command"), lineOf(source, "execute(): void;"), lineOf(source, "undo(): void;")],
  insertCtor: lineOf(source, "constructor(private doc: TextDocument, private at: number, private text: string)"),
  run: [lineOf(source, "run(command: Command)"), lineOf(source, "command.execute();")],
  push: lineOf(source, "this.done.push(command)"),
  insertExec: lineOf(source, "this.doc.insert(this.at, this.text)"),
  docInsert: lineOf(source, "this.text = this.text.slice(0, at) + text"),
  deleteCtor: lineOf(source, "constructor(private doc: TextDocument, private at: number, private length: number)"),
  deleteExec: lineOf(source, "this.removed = this.doc.remove(this.at, this.length)"),
  undo: lineOf(source, "this.done.pop()?.undo()"),
  deleteUndo: lineOf(source, "this.doc.insert(this.at, this.removed)"),
  insertUndo: lineOf(source, "this.doc.remove(this.at, this.text.length)"),
};

export function record(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "toolbar", label: "Toolbar", kind: "client", x: 11, y: 50, members: ["type, delete, undo"] },
      { id: "history", label: "History", kind: "class", x: 40, y: 50, members: ["done: []"] },
      { id: "insert", label: "InsertText", kind: "object", x: 66, y: 18, members: ["at 0, \"Hello world\""] },
      { id: "delete", label: "DeleteText", kind: "object", x: 66, y: 82, members: ["at 5, length 6"] },
      { id: "doc", label: "TextDocument", kind: "class", x: 90, y: 50, members: ['""'] },
    ],
    [
      { id: "toolbar-history", from: "toolbar", to: "history", kind: "uses" },
      { id: "history-insert", from: "history", to: "insert", kind: "uses", label: "Command" },
      { id: "history-delete", from: "history", to: "delete", kind: "uses", label: "Command" },
      { id: "insert-doc", from: "insert", to: "doc", kind: "uses" },
      { id: "delete-doc", from: "delete", to: "doc", kind: "uses" },
    ],
  );
  const node = (id: string) => frame.nodes.find((n) => n.id === id) as DiagramNode;
  const show = (doc: string, stack: string) => {
    node("doc").members = [JSON.stringify(doc)];
    node("history").members = [`done: [${stack}]`];
  };

  frame.hidden = ["insert", "delete"];
  frame.marks = { history: "focus", doc: "focus" };
  rec.step(frame, "An empty document, and a History that will remember every action. Each action will be an object with two methods: execute and undo.", LINES.command);

  frame.hidden = ["delete"];
  frame.marks = { toolbar: "focus", insert: "change" };
  rec.step(frame, "The user types \"Hello world\". The toolbar does not touch the document: it creates an InsertText command that remembers where and what.", LINES.insertCtor);

  frame.marks = { toolbar: "focus", "toolbar-history": "focus", history: "focus", "history-insert": "focus", insert: "focus" };
  frame.message = { edge: "toolbar-history", label: "run(insert)" };
  rec.step(frame, "It hands the command to History.run. History knows only that it is a Command.", LINES.run);

  show("Hello world", "Insert");
  frame.marks = { insert: "change", "insert-doc": "focus", doc: "change", history: "settled" };
  frame.message = { edge: "insert-doc", label: "insert(0, \"Hello world\")" };
  rec.step(frame, "execute() inserts the text into the document, and History pushes the command onto its stack.", [LINES.insertExec, LINES.docInsert, LINES.push]);

  frame.hidden = [];
  show("Hello", "Insert, Delete");
  frame.marks = { delete: "change", "history-delete": "focus", "delete-doc": "focus", doc: "change", history: "settled", insert: "dim", "insert-doc": "dim" };
  frame.message = { edge: "delete-doc", label: "remove(5, 6)" };
  rec.step(
    frame,
    "The user deletes \" world\". A DeleteText command runs and keeps what it removed, \" world\", because undo will need it. The document now reads \"Hello\".",
    [LINES.deleteCtor, LINES.deleteExec, LINES.push],
  );

  frame.marks = { toolbar: "focus", "toolbar-history": "focus", history: "focus" };
  frame.message = { edge: "toolbar-history", label: "undo()" };
  rec.step(frame, "Now the user presses undo. History does not need to know what the last action was: it just pops the top of its stack.", LINES.undo);

  show("Hello world", "Insert");
  frame.marks = { history: "settled", "history-delete": "focus", delete: "change", "delete-doc": "focus", doc: "change" };
  frame.message = { edge: "delete-doc", label: "insert(5, \" world\")" };
  rec.step(frame, "The DeleteText reverses itself: it puts back the text it saved. \"Hello world\" is back.", LINES.deleteUndo);

  show("", "");
  frame.marks = { history: "settled", "history-insert": "focus", insert: "change", "insert-doc": "focus", doc: "change", delete: "dim", "history-delete": "dim", "delete-doc": "dim" };
  frame.message = { edge: "insert-doc", label: "remove(0, 11)" };
  rec.step(frame, "Undo again: the InsertText removes the 11 characters it added. The document is empty and the stack is empty.", [LINES.undo, LINES.insertUndo]);

  frame.marks = { toolbar: "settled", history: "settled", doc: "settled", insert: "accent", delete: "accent" };
  frame.message = undefined;
  rec.step(
    frame,
    "A new action, say Bold, is one new command class with execute and undo. History, the toolbar and the document do not change, and undo works for it at once.",
    LINES.command,
  );

  return rec.done();
}
