import { lineRange, createRecorder, type Timeline, diagramFrame, type DiagramFrame } from "@cs/visualization";
import type { PatternProfile } from "@cs/design-patterns-shared";

export const profile: PatternProfile = {
  intent: "Add new operations to a family of classes without editing any of them.",
  problem:
    "A document is made of Paragraphs, Images and Tables. Exporting to HTML means adding exportHtml() to every node. Then counting words means adding countWords() to every node again. The node classes keep growing with jobs that are not really theirs.",
  solution:
    "Give every node one method, accept(visitor), that calls back the visitor method for its own kind. Each operation becomes one Visitor class that holds all of its logic in one place. A new operation is a new visitor, and the nodes stay as they are.",
  participants: [
    { name: "Node (Paragraph, Image, Table)", role: "The elements. Each has one method, accept(visitor), that calls the visitor method named for its own class." },
    { name: "Visitor", role: "The interface. It has one visit method per kind of node." },
    { name: "HtmlExporter, WordCounter", role: "Concrete visitors. Each one is a whole operation over every kind of node." },
    { name: "Client", role: "Picks a visitor and hands it to a node, or to every node in a structure." },
  ],
  useWhen: [
    "You have a stable set of classes (a syntax tree, a document, a shape hierarchy) and a growing list of operations on them.",
    "An operation needs different code for each class, and you want that code together in one place.",
    "You do not want export, validation or reporting logic mixed into the model classes.",
  ],
  avoidWhen: [
    "The set of classes changes often. Each new node means a new method in the Visitor and in every visitor class.",
    "There is one operation, or the operations are simple. A method on the class is easier to read.",
  ],
};

/**
 * Line numbers below refer to document.ts, the file the lesson displays and runs. An array lists every
 * line to highlight (it is not a from-to range), hence `lineRange`.
 * Layout: client on the left, then the node, the visitor interface and the concrete visitors.
 */
const LINES = {
  nodes: lineRange(10, 12),
  accept: lineRange(16, 18),
  interface: lineRange(4, 8),
  htmlParagraph: lineRange(37, 39),
  counterParagraph: lineRange(49, 51),
  htmlExporter: lineRange(36, 46),
};

export function record(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "client", label: "Client", kind: "client", x: 11, y: 50 },
      { id: "paragraph", label: "Paragraph", kind: "class", x: 40, y: 34, members: ["text", "accept(visitor)"] },
      { id: "others", label: "Image, Table", kind: "class", x: 40, y: 80, members: ["accept(visitor)"] },
      { id: "iface", label: "Visitor", kind: "interface", x: 66, y: 50, members: ["visitParagraph()", "visitImage()", "visitTable()"] },
      { id: "html", label: "HtmlExporter", kind: "class", x: 90, y: 24 },
      { id: "counter", label: "WordCounter", kind: "class", x: 90, y: 76 },
    ],
    [
      { id: "client-paragraph", from: "client", to: "paragraph", kind: "uses" },
      { id: "paragraph-iface", from: "paragraph", to: "iface", kind: "uses" },
      { id: "others-iface", from: "others", to: "iface", kind: "uses" },
      { id: "html-iface", from: "html", to: "iface", kind: "implements" },
      { id: "counter-iface", from: "counter", to: "iface", kind: "implements" },
    ],
  );

  rec.step(frame, "A document holds Paragraphs, Images and Tables. We want to export it to HTML, and later count its words, without stuffing both jobs into every node.", LINES.nodes);

  frame.marks = { client: "focus", "client-paragraph": "focus", paragraph: "focus", others: "dim", "others-iface": "dim" };
  frame.message = { edge: "client-paragraph", label: "accept(html)" };
  rec.step(frame, "The Client hands an HtmlExporter to a Paragraph by calling accept(). The Paragraph is the one in charge of the visit.", LINES.accept);

  frame.marks = { paragraph: "focus", "paragraph-iface": "focus", iface: "focus", others: "dim", "others-iface": "dim" };
  frame.message = { edge: "paragraph-iface", label: "visitParagraph(this)" };
  rec.step(frame, "The Paragraph does not know what the visitor does. It only knows its own kind, so it calls visitParagraph and passes itself. This is double dispatch: the visitor is picked by the caller, the method by the node's class.", LINES.accept);

  frame.marks = { html: "focus", "html-iface": "focus", iface: "focus", paragraph: "dim", "paragraph-iface": "dim", others: "dim", "others-iface": "dim", counter: "dim", "counter-iface": "dim" };
  frame.message = undefined;
  rec.step(frame, "HtmlExporter's visitParagraph runs. It reads the text from the node and builds <p>…</p>.", LINES.htmlParagraph);

  frame.marks = { html: "settled", "html-iface": "settled", "paragraph-iface": "settled", "client-paragraph": "settled", counter: "dim", "counter-iface": "dim", others: "dim", "others-iface": "dim" };
  frame.message = { edge: "client-paragraph", label: "<p>Hello</p>", reverse: true };
  rec.step(frame, "The result travels back up to the Client. HtmlExporter holds the whole HTML operation, in one class, for every kind of node.", LINES.htmlExporter);

  frame.marks = { client: "focus", "client-paragraph": "focus", paragraph: "change", counter: "change", "counter-iface": "change", html: "dim", "html-iface": "dim", others: "dim", "others-iface": "dim" };
  frame.message = { edge: "client-paragraph", label: "accept(counter)" };
  rec.step(frame, "Now the same Paragraph gets a different visitor, a WordCounter. The Paragraph's code is exactly the same.", LINES.accept);

  frame.marks = { counter: "settled", "counter-iface": "settled", "paragraph-iface": "settled", "client-paragraph": "settled", html: "dim", "html-iface": "dim", others: "dim", "others-iface": "dim" };
  frame.message = { edge: "client-paragraph", label: "2", reverse: true };
  rec.step(frame, "WordCounter's visitParagraph counts the words and the answer is 2. Same node, new operation, no node was edited.", LINES.counterParagraph);

  frame.marks = { paragraph: "settled", others: "settled", client: "settled", iface: "accent", counter: "accent" };
  frame.message = undefined;
  rec.step(frame, "A new operation, such as a spell checker, is one new class that implements Visitor. Paragraph, Image and Table do not change.", LINES.interface);

  frame.marks = { others: "change", "others-iface": "change", iface: "change", paragraph: "dim", html: "dim", counter: "dim" };
  rec.step(frame, "The price runs the other way. A new kind of node, say a Video, means a new visitVideo in the interface and in every visitor.", LINES.interface);

  return rec.done();
}
