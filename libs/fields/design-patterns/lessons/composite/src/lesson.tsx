import { Callout, CodeBlock, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { DiagramVisualizer } from "@cs/visualization";
import { PatternProfileCard } from "@cs/design-patterns-shared";
import source from "./disk.ts?raw";
import { profile, record } from "./scenario";

const PROBLEM = `function totalSize(item: FileInfo | FolderInfo): number {
  if (item.type === "file") return item.kb;
  let total = 0;
  for (const child of item.children) {
    total += child.type === "file" ? child.kb : totalSize(child);
  }
  return total;
}
// countFiles(), findLargest(), render() all repeat the same checks`;

const USAGE = `const project = new FolderEntry("project/").add(
  new FileEntry("README.md", 4),
  new FolderEntry("src/").add(new FileEntry("app.ts", 12), new FileEntry("util.ts", 3)),
);

project.size(); // 19
new FileEntry("notes.txt", 2).size(); // 2: same call for one file`;

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            An army general gives one order to a division. The division passes it to its brigades, the brigades to their
            platoons, and the platoons to soldiers. The general does not care how deep the chain goes: a division and a
            single soldier both just &ldquo;take the order&rdquo;.
          </p>
          <p>
            Code meets the same tree all the time: folders and files, menus and menu items, a page made of panels made of
            buttons. Without a pattern, every operation on the tree checks what it holds at each level:
          </p>
        </Prose>
        <CodeBlock code={PROBLEM} lang="typescript" label="Without Composite" className="mt-4" />
        <Prose className="mt-4">
          <p>
            A <strong>Composite</strong> gives the single thing and the group the same interface. A group answers by asking
            its children, so the recursion is written once, inside the group.
          </p>
        </Prose>
        <KeyIdea className="mt-6">{profile.intent}</KeyIdea>
      </LessonSection>

      <LessonSection id="shape" step={2} title="The shape of it">
        <PatternProfileCard profile={profile} />
      </LessonSection>

      <LessonSection id="watch" step={3} title="Watch it work">
        <DiagramVisualizer label="Composite adding up a folder's size, step by step" timeline={TIMELINE} code={{ source, lang: "typescript", label: "disk.ts" }} />
      </LessonSection>

      <LessonSection id="use" step={4} title="Using it">
        <CodeBlock code={USAGE} lang="typescript" label="Usage" />
        <div className="mt-6 grid gap-4">
          <Callout kind="tip" title="You have already used this">
            The DOM is a composite: an element and a whole subtree both answer <code>textContent</code> and{" "}
            <code>remove()</code>. So is a React component tree, and a scene graph in a game engine.
          </Callout>
          <Callout kind="warn">
            Keep child management (<code>add</code>, <code>remove</code>) on the composite only. Putting it on the shared
            interface lets a caller &ldquo;add&rdquo; to a file, which can only fail at run time.
          </Callout>
        </div>
      </LessonSection>
    </>
  );
}
