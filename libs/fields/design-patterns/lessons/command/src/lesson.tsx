import { Callout, CodeBlock, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { DiagramVisualizer } from "@cs/visualization";
import { PatternProfileCard } from "@cs/design-patterns-shared";
import source from "./editor.ts?raw";
import { profile, record } from "./scenario";

const PROBLEM = `boldButton.onClick = () => doc.bold(selection);
deleteKey.onKeyDown = () => doc.remove(cursor, 1);
undoButton.onClick = () => {
  // undo what? a call leaves nothing behind
};`;

const USAGE = `const doc = new TextDocument();
const history = new History();

history.run(new InsertText(doc, 0, "Hello world"));
history.run(new DeleteText(doc, 5, 6));   // doc.text: "Hello"

history.undo();                            // doc.text: "Hello world"
history.undo();                            // doc.text: ""`;

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            In a restaurant the waiter does not shout your order into the kitchen. They write it on a slip. The slip can wait
            in a queue, be handed to whichever cook is free, be read back to you, or be torn up if you change your mind. The
            order has become a <em>thing</em>.
          </p>
          <p>
            In code, a button usually calls a method and the call is gone. That is fine until someone asks for undo:
          </p>
        </Prose>
        <CodeBlock code={PROBLEM} lang="typescript" label="Without Command" className="mt-4" />
        <Prose className="mt-4">
          <p>
            The <strong>Command</strong> pattern writes the slip. Each action becomes an object that holds what it needs and
            knows how to do itself and how to undo itself. Because it is an object, it can be kept in a list.
          </p>
        </Prose>
        <KeyIdea className="mt-6">{profile.intent}</KeyIdea>
      </LessonSection>

      <LessonSection id="shape" step={2} title="The shape of it">
        <PatternProfileCard profile={profile} />
      </LessonSection>

      <LessonSection id="watch" step={3} title="Watch it work">
        <Prose>
          <p>The document&rsquo;s text and the history&rsquo;s stack are shown inside their boxes as they change.</p>
        </Prose>
        <DiagramVisualizer label="Command with undo in a text editor, step by step" timeline={TIMELINE} code={{ source, lang: "typescript", label: "editor.ts" }} />
      </LessonSection>

      <LessonSection id="use" step={4} title="Using it">
        <CodeBlock code={USAGE} lang="typescript" label="Usage" />
        <div className="mt-6 grid gap-4">
          <Callout kind="tip" title="You have already used this">
            Undo in every editor, Redux actions, database migrations with <code>up</code> and <code>down</code>, job queues
            that store a task to run later, and the command palette in your IDE all treat actions as objects.
          </Callout>
          <Callout kind="note" title="Redo is one more stack">
            Push each undone command onto a second stack. Redo pops from it and calls <code>execute</code> again, and any new
            action clears it.
          </Callout>
          <Callout kind="warn">
            A command must save whatever it needs to undo itself <em>when it runs</em>. DeleteText keeps the text it removed;
            if it only kept the position and length, undo would have nothing to put back.
          </Callout>
        </div>
      </LessonSection>
    </>
  );
}
