import { createRecorder, diagramFrame, type DiagramFrame, type Timeline } from "@cs/visualization";
import { lineOf, type PatternProfile } from "@cs/design-patterns-shared";
import source from "./ui-kit.ts?raw";

export const profile: PatternProfile = {
  intent: "Create whole families of related objects through one interface, so the parts always match and callers never name a concrete class.",
  problem:
    "The same app runs in a browser and in a terminal. A confirmation needs a dialog and a button, and they must come from the same world: a web button inside a terminal dialog is nonsense. With new WebButton() and new TerminalDialog() scattered through the code, every screen checks the platform, and one forgotten check mixes the two.",
  solution:
    "Define UiKit, an interface with one method per part: createButton and createDialog. WebKit and TerminalKit each make a full, matching set. Screens receive one kit at start-up and build everything through it, so they cannot mix families and never mention a platform.",
  participants: [
    { name: "Abstract factory (UiKit)", role: "Declares one creation method for each kind of product in the family." },
    { name: "Concrete factories (WebKit, TerminalKit)", role: "Each makes a complete family whose parts work together." },
    { name: "Abstract products (Button, Dialog)", role: "The interfaces callers use for each part." },
    { name: "Concrete products (web button, terminal dialog...)", role: "The real parts, made only by their own family's factory." },
    { name: "Client (confirmDelete)", role: "Gets one factory and builds through it, without knowing which family it is." },
  ],
  useWhen: [
    "Your code must work with several families of related objects (UI themes or platforms, database drivers with connection and query objects, cloud providers) and the parts must not be mixed.",
    "You want to choose the whole family once, at start-up or in configuration.",
  ],
  avoidWhen: [
    "There is only one kind of product. A Factory Method or a plain function is enough.",
    "New kinds of product are added often. Each one means a new method on the interface and in every factory.",
  ],
  related: ["factory-method", "builder", "singleton"],
};

const LINES = {
  kit: [lineOf(source, "export interface UiKit"), lineOf(source, "createButton(label: string): Button;"), lineOf(source, "createDialog(title: string): Dialog;")],
  families: [lineOf(source, "export class WebKit implements UiKit"), lineOf(source, "export class TerminalKit implements UiKit")],
  client: lineOf(source, "export function confirmDelete(kit: UiKit)"),
  askDialog: lineOf(source, 'const dialog = kit.createDialog("Delete file?")'),
  askButton: lineOf(source, 'const button = kit.createButton("Delete")'),
  render: lineOf(source, "return dialog.render(button.render())"),
  webDialog: lineOf(source, "return { render: (body) => `<dialog>"),
  webButton: lineOf(source, "return { render: () => `<button>"),
  termDialog: lineOf(source, "return { render: (body) => `== ${title} ==\\n${body}` }"),
  termButton: lineOf(source, "return { render: () => `[ ${label} ]` }"),
};

export function record(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "client", label: "confirmDelete", kind: "client", x: 11, y: 50, members: ["kit: UiKit"] },
      { id: "kit", label: "UiKit", kind: "interface", x: 50, y: 12, members: ["createButton()", "createDialog()"] },
      { id: "web", label: "WebKit", kind: "class", x: 36, y: 46 },
      { id: "term", label: "TerminalKit", kind: "class", x: 60, y: 82 },
      { id: "wDialog", label: "web Dialog", kind: "object", x: 85, y: 22 },
      { id: "wButton", label: "web Button", kind: "object", x: 85, y: 44 },
      { id: "tDialog", label: "terminal Dialog", kind: "object", x: 85, y: 68 },
      { id: "tButton", label: "terminal Button", kind: "object", x: 85, y: 90 },
    ],
    [
      { id: "web-kit", from: "web", to: "kit", kind: "implements" },
      { id: "term-kit", from: "term", to: "kit", kind: "implements" },
      { id: "client-web", from: "client", to: "web", kind: "uses" },
      { id: "client-term", from: "client", to: "term", kind: "uses" },
      { id: "web-wDialog", from: "web", to: "wDialog", kind: "creates" },
      { id: "web-wButton", from: "web", to: "wButton", kind: "creates" },
      { id: "term-tDialog", from: "term", to: "tDialog", kind: "creates" },
      { id: "term-tButton", from: "term", to: "tButton", kind: "creates" },
    ],
  );
  const products = ["wDialog", "wButton", "tDialog", "tButton"];

  frame.hidden = [...products, "client-web", "client-term"];
  frame.marks = { kit: "accent" };
  rec.step(frame, "A confirmation needs a dialog and a button, and they must come from the same world, web or terminal. UiKit declares one creation method for each part.", LINES.kit);

  frame.marks = { kit: "settled", web: "focus", term: "focus", "web-kit": "focus", "term-kit": "focus" };
  rec.step(frame, "Two concrete factories implement it. Each one makes a complete, matching family.", LINES.families);

  frame.hidden = ["wButton", "tDialog", "tButton", "client-term"];
  frame.marks = { client: "focus", "client-web": "focus", web: "focus", "web-wDialog": "change", wDialog: "change" };
  frame.message = { edge: "client-web", label: 'createDialog("Delete file?")' };
  rec.step(frame, "In the browser, start-up hands confirmDelete a WebKit. It asks the kit for a dialog, without knowing which kit it holds, and gets a web dialog.", [LINES.client, LINES.askDialog, LINES.webDialog]);

  frame.hidden = ["tDialog", "tButton", "client-term"];
  frame.marks = { client: "focus", "client-web": "focus", web: "focus", wDialog: "settled", "web-wDialog": "settled", "web-wButton": "change", wButton: "change" };
  frame.message = { edge: "client-web", label: 'createButton("Delete")' };
  rec.step(frame, "Then a button, from the same kit, so it is a web button too. The two parts cannot come from different families.", [LINES.askButton, LINES.webButton]);

  frame.marks = { client: "change", "client-web": "settled", web: "settled", wDialog: "settled", wButton: "settled", "web-wDialog": "settled", "web-wButton": "settled" };
  frame.message = undefined;
  rec.step(frame, "The dialog renders the button inside it: <dialog><h2>Delete file?</h2><button>Delete</button></dialog>.", LINES.render);

  frame.hidden = ["tButton", "client-web"];
  frame.marks = { client: "focus", "client-term": "focus", term: "focus", "term-tDialog": "change", tDialog: "change", wDialog: "dim", wButton: "dim", web: "dim" };
  frame.message = { edge: "client-term", label: 'createDialog("Delete file?")' };
  rec.step(frame, "In the terminal, start-up hands the very same function a TerminalKit instead. The same call now makes a terminal dialog.", [LINES.askDialog, LINES.termDialog]);

  frame.hidden = ["client-web"];
  frame.marks = { client: "focus", "client-term": "focus", term: "focus", tDialog: "settled", "term-tDialog": "settled", "term-tButton": "change", tButton: "change", wDialog: "dim", wButton: "dim", web: "dim" };
  frame.message = { edge: "client-term", label: 'createButton("Delete")' };
  rec.step(frame, "And a terminal button.", [LINES.askButton, LINES.termButton]);

  frame.marks = { client: "change", "client-term": "settled", term: "settled", tDialog: "settled", tButton: "settled", "term-tDialog": "settled", "term-tButton": "settled", wDialog: "dim", wButton: "dim", web: "dim" };
  frame.message = undefined;
  rec.step(frame, "The result is plain text this time: == Delete file? == and [ Delete ] below it. confirmDelete did not change at all.", LINES.render);

  frame.hidden = ["client-web"];
  frame.marks = { kit: "accent", web: "settled", term: "settled", client: "settled" };
  rec.step(
    frame,
    "A new family, say a mobile kit, is one new class. The cost runs the other way: a new kind of part, such as a checkbox, means a new method on UiKit and in every kit.",
    [...LINES.kit, ...LINES.families],
  );

  return rec.done();
}
