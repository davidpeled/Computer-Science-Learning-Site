import { createRecorder, diagramFrame, type DiagramFrame, type Timeline } from "@cs/visualization";
import { lineOf, type PatternProfile } from "@cs/design-patterns-shared";
import source from "./disk.ts?raw";

export const profile: PatternProfile = {
  intent: "Treat a single object and a group of objects the same way, so code can work on a whole tree without asking what each part is.",
  problem:
    "A disk-usage tool must add up the size of a project. Files have a size; folders hold files and more folders. Without a shared interface, every caller writes the same recursive walk full of `if (it is a folder)` checks, and each new kind of entry (a link, a zip) means editing all of them.",
  solution:
    "Give files and folders one interface, `Entry`, with `size()`. A file returns its own size. A folder returns the sum of its children's `size()`, whatever they are. The caller asks the top folder once, and the recursion lives inside the folders.",
  participants: [
    { name: "Component (Entry)", role: "The one interface every part of the tree offers: here, size()." },
    { name: "Leaf (FileEntry)", role: "A part with no children. It does the real work itself." },
    { name: "Composite (FolderEntry)", role: "A part that holds children (leaves or other composites) and answers by combining their answers." },
    { name: "Client (disk-usage tool)", role: "Talks only to Entry, so a single file and a whole drive look the same to it." },
  ],
  useWhen: [
    "Your data is a tree: folders and files, menus and items, a UI made of panels and widgets, a drawing made of groups and shapes.",
    "Callers should run the same operation on one item or a whole group without checking which they have.",
  ],
  avoidWhen: [
    "The structure is flat. A plain list is simpler.",
    "Leaves and groups need very different operations. Forcing them into one interface fills leaves with methods that make no sense (add() on a file).",
  ],
  related: ["decorator", "iterator", "visitor"],
};

const LINES = {
  entry: [lineOf(source, "export interface Entry"), lineOf(source, "size(): number;")],
  leafClass: lineOf(source, "export class FileEntry"),
  leafSize: lineOf(source, "return this.kb"),
  compositeClass: lineOf(source, "export class FolderEntry"),
  children: lineOf(source, "private readonly children"),
  loop: lineOf(source, "for (const child of this.children)"),
  total: lineOf(source, "return total"),
  add: [lineOf(source, "add(...entries: Entry[])"), lineOf(source, "this.children.push")],
};

/** The tree in the walkthrough, sizes in KB. The test checks the real code gives the same answers. */
export const TREE = { readme: 4, app: 12, util: 3 } as const;

export function record(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "client", label: "Disk usage", kind: "client", x: 10, y: 50, members: ["root.size()"] },
      { id: "project", label: "project/", kind: "object", x: 36, y: 50, members: ["folder"] },
      { id: "readme", label: "README.md", kind: "object", x: 64, y: 16, members: ["file, 4 KB"] },
      { id: "src", label: "src/", kind: "object", x: 64, y: 72, members: ["folder"] },
      { id: "app", label: "app.ts", kind: "object", x: 90, y: 50, members: ["file, 12 KB"] },
      { id: "util", label: "util.ts", kind: "object", x: 90, y: 90, members: ["file, 3 KB"] },
    ],
    [
      { id: "client-project", from: "client", to: "project", kind: "uses" },
      { id: "project-readme", from: "project", to: "readme", kind: "uses" },
      { id: "project-src", from: "project", to: "src", kind: "uses" },
      { id: "src-app", from: "src", to: "app", kind: "uses" },
      { id: "src-util", from: "src", to: "util", kind: "uses" },
    ],
  );

  frame.marks = { project: "accent", src: "accent", readme: "focus", app: "focus", util: "focus" };
  rec.step(
    frame,
    "A project folder with a README and a src folder inside it. Files (leaves) and folders (composites) both are an Entry: they all answer size().",
    [...LINES.entry, LINES.leafClass, LINES.compositeClass],
  );

  frame.marks = { client: "focus", "client-project": "focus", project: "focus" };
  frame.message = { edge: "client-project", label: "size()" };
  rec.step(frame, "The disk-usage tool asks the top folder for its size. It does not know, or care, what is inside.", LINES.entry);

  frame.marks = { project: "focus", "project-readme": "focus", readme: "change" };
  frame.message = { edge: "project-readme", label: "size()" };
  rec.step(frame, "A folder answers by asking each child the same question. The first child is a file: it simply knows its size.", [LINES.loop, LINES.leafClass, LINES.leafSize]);

  frame.marks = { project: "focus", "project-readme": "settled", readme: "settled" };
  frame.message = { edge: "project-readme", label: "4", reverse: true };
  rec.step(frame, "README.md answers 4 KB. The folder adds it to its total.", [LINES.leafSize, LINES.loop]);

  frame.marks = { project: "focus", readme: "settled", "project-readme": "settled", "project-src": "focus", src: "focus" };
  frame.message = { edge: "project-src", label: "size()" };
  rec.step(frame, "The next child is a folder. The project folder calls it exactly the same way: size(). Now src does what project did, one level down.", [LINES.loop, LINES.compositeClass, LINES.children]);

  frame.marks = { readme: "settled", "project-readme": "settled", src: "focus", "src-app": "focus", app: "change" };
  frame.message = { edge: "src-app", label: "size()" };
  rec.step(frame, "src asks app.ts, which answers 12 KB.", [LINES.loop, LINES.leafClass, LINES.leafSize]);

  frame.marks = { readme: "settled", "project-readme": "settled", app: "settled", "src-app": "settled", src: "focus", "src-util": "focus", util: "change" };
  frame.message = { edge: "src-util", label: "size()" };
  rec.step(frame, "Then util.ts, which answers 3 KB.", [LINES.loop, LINES.leafClass, LINES.leafSize]);

  frame.marks = { readme: "settled", "project-readme": "settled", app: "settled", util: "settled", "src-app": "settled", "src-util": "settled", src: "settled", "project-src": "settled", project: "focus" };
  frame.message = { edge: "project-src", label: "15", reverse: true };
  rec.step(frame, "src returns its total, 12 + 3 = 15 KB. To the project folder it is just one more answer, like the README's.", LINES.total);

  frame.marks = Object.fromEntries([...frame.nodes.map((n) => n.id), ...frame.edges.map((e) => e.id)].map((id) => [id, "settled" as const]));
  frame.message = { edge: "client-project", label: "19", reverse: true };
  rec.step(frame, "The project answers 4 + 15 = 19 KB. One call from the tool; the recursion happened inside the folders.", LINES.total);

  frame.marks = { client: "settled", "client-project": "settled", project: "accent", src: "accent" };
  frame.message = undefined;
  rec.step(
    frame,
    "Nest folders ten deep or add a new kind of entry, such as a symlink: the tool does not change. Anything that implements Entry fits anywhere in the tree.",
    LINES.add,
  );

  return rec.done();
}
