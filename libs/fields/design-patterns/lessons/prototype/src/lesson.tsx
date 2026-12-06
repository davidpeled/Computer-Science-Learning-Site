import { Callout, CodeBlock, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { DiagramVisualizer } from "@cs/visualization";
import { PatternProfileCard } from "@cs/design-patterns-shared";
import source from "./enemies.ts?raw";
import { profile, record } from "./scenario";

const PROBLEM = `function spawn(kind: string, x: number, y: number) {
  switch (kind) {
    case "captain":
      return new Enemy("orc captain", 80, { x, y }, ["axe", "key"]);
    case "archer":
      return new Enemy("orc archer", 40, { x, y }, ["bow"]);
    // every enemy the designer makes needs a new case here
  }
}`;

const USAGE = `const spawner = new Spawner();
spawner.register("captain", loadFromEditor("orc-captain.json"));
spawner.register("archer", loadFromEditor("orc-archer.json"));

const a = spawner.spawn("captain", 10, 4);
const b = spawner.spawn("captain", 30, 7);
a.loot.pop(); // b and the prototype keep their loot`;

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A baker does not design every cake from nothing. They perfect one, make a mold of it, and fill the mold again
            and again. Each cake can then get its own icing, and decorating one does not change the others.
          </p>
          <p>
            In code, some objects take real work to set up: tuned by a designer, loaded from files, computed. When code
            creates them by class and settings, it must know every class and every setting:
          </p>
        </Prose>
        <CodeBlock code={PROBLEM} lang="typescript" label="Without Prototype" className="mt-4" />
        <Prose className="mt-4">
          <p>
            A <strong>Prototype</strong> is the mold: a ready-made object that can copy itself. Code asks for a copy and
            changes only what differs.
          </p>
        </Prose>
        <KeyIdea className="mt-6">{profile.intent}</KeyIdea>
      </LessonSection>

      <LessonSection id="shape" step={2} title="The shape of it">
        <PatternProfileCard profile={profile} />
      </LessonSection>

      <LessonSection id="watch" step={3} title="Watch it work">
        <DiagramVisualizer label="Prototype spawning game enemies, step by step" timeline={TIMELINE} code={{ source, lang: "typescript", label: "enemies.ts" }} />
      </LessonSection>

      <LessonSection id="use" step={4} title="Using it">
        <CodeBlock code={USAGE} lang="typescript" label="Usage" />
        <div className="mt-6 grid gap-4">
          <Callout kind="tip" title="You have already used this">
            JavaScript is built on it: every object has a prototype it inherits from, and <code>Object.create(proto)</code>{" "}
            makes a new object from one. <code>structuredClone(value)</code> makes the deep copies this pattern needs.
          </Callout>
          <Callout kind="warn" title="Shallow copies share">
            <code>{"{ ...obj }"}</code> and <code>Object.assign</code> copy only the top level. Arrays and objects inside are
            shared between the original and the copy, so changing one changes both. Decide for each field whether it must
            be copied deeply.
          </Callout>
        </div>
      </LessonSection>
    </>
  );
}
