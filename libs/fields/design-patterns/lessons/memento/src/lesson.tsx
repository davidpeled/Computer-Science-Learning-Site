import { Callout, CodeBlock, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { DiagramVisualizer } from "@cs/visualization";
import { PatternProfileCard } from "@cs/design-patterns-shared";
import source from "./photo-editor.ts?raw";
import { profile, record } from "./scenario";

const PROBLEM = `class History {
  private saved: { brightness: number; filter: string }[] = [];

  record(editor: PhotoEditor) {
    // reaches into the editor's fields, so they can no longer be private
    this.saved.push({ brightness: editor.brightness, filter: editor.filter });
    // add "crop" to the editor and Undo silently forgets it
  }
}`;

const USAGE = `const editor = new PhotoEditor();
const history = new History();

function edit(label: string, change: Partial<PhotoState>) {
  history.push(editor.save(label));
  editor.apply(change);
}

function undo() {
  const last = history.pop();
  if (last) editor.restore(last);
}`;

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Before a risky move in a video game, you save. The save file is a sealed snapshot of the whole game: you do not
            read it or edit it, you just keep it, and loading it puts everything back exactly as it was.
          </p>
          <p>
            Programs need the same for undo, drafts and rollbacks. The tempting way is to let the history copy the
            object&rsquo;s fields itself, which means it must know them all:
          </p>
        </Prose>
        <CodeBlock code={PROBLEM} lang="typescript" label="Without Memento" className="mt-4" />
        <Prose className="mt-4">
          <p>
            A <strong>Memento</strong> is the save file. The object makes its own snapshot and restores from it; whoever
            stores the snapshots treats them as sealed.
          </p>
        </Prose>
        <KeyIdea className="mt-6">{profile.intent}</KeyIdea>
      </LessonSection>

      <LessonSection id="shape" step={2} title="The shape of it">
        <PatternProfileCard profile={profile} />
      </LessonSection>

      <LessonSection id="watch" step={3} title="Watch it work">
        <DiagramVisualizer label="Memento snapshots undoing a photo edit, step by step" timeline={TIMELINE} code={{ source, lang: "typescript", label: "photo-editor.ts" }} />
      </LessonSection>

      <LessonSection id="use" step={4} title="Using it">
        <CodeBlock code={USAGE} lang="typescript" label="Usage" />
        <div className="mt-6 grid gap-4">
          <Callout kind="note" title="Memento or Command for undo?">
            A <strong>Command</strong> undoes by running the opposite of each action, so it stores only what changed. A{" "}
            <strong>Memento</strong> stores the whole state and simply puts it back. Mementos are simpler and always
            correct; commands use less memory. Editors often mix them.
          </Callout>
          <Callout kind="tip" title="You have already used this">
            Redux&rsquo;s time-travel debugging keeps every past state, a database transaction&rsquo;s savepoint is a
            memento, and so is a game&rsquo;s save slot.
          </Callout>
        </div>
      </LessonSection>
    </>
  );
}
