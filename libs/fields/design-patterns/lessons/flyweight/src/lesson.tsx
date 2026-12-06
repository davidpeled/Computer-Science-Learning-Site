import { Callout, CodeBlock, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { DiagramVisualizer } from "@cs/visualization";
import { PatternProfileCard } from "@cs/design-patterns-shared";
import source from "./markers.ts?raw";
import { profile, record } from "./scenario";

const PROBLEM = `class Marker {
  icon = loadImage(\`icons/\${this.kind}.png\`); // 40 KB, loaded again for every marker

  constructor(readonly kind: string, readonly x: number, readonly y: number) {}
}

const markers = places.map((p) => new Marker(p.kind, p.x, p.y)); // 10,000 × 40 KB`;

const USAGE = `const styles = new StyleFactory();
const markers = places.map((p) => new Marker(p.x, p.y, styles.get(p.kind)));

for (const marker of markers) canvas.paint(marker.draw());
styles.size; // 2, however many places there are`;

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A printed book uses the letter &ldquo;e&rdquo; thousands of times, but the printer keeps one design of
            &ldquo;e&rdquo; in the font. Each page only records <em>where</em> each &ldquo;e&rdquo; goes. Nobody stores a
            fresh drawing of the letter for every place it appears.
          </p>
          <p>
            Programs sometimes create objects in the tens of thousands: map markers, characters in an editor, trees in a
            game forest, particles. When each one carries its own copy of data that is identical across many of them, memory
            runs out:
          </p>
        </Prose>
        <CodeBlock code={PROBLEM} lang="typescript" label="Without Flyweight" className="mt-4" />
        <Prose className="mt-4">
          <p>
            A <strong>Flyweight</strong> is the font: the shared, unchanging part, kept once and pointed at by every object
            that needs it. Each object keeps only what is truly its own.
          </p>
        </Prose>
        <KeyIdea className="mt-6">{profile.intent}</KeyIdea>
      </LessonSection>

      <LessonSection id="shape" step={2} title="The shape of it">
        <PatternProfileCard profile={profile} />
      </LessonSection>

      <LessonSection id="watch" step={3} title="Watch it work">
        <DiagramVisualizer label="Flyweight map markers sharing their icons, step by step" timeline={TIMELINE} code={{ source, lang: "typescript", label: "markers.ts" }} />
      </LessonSection>

      <LessonSection id="use" step={4} title="Using it">
        <CodeBlock code={USAGE} lang="typescript" label="Usage" />
        <div className="mt-6 grid gap-4">
          <Callout kind="tip" title="You have already used this">
            JavaScript engines share one copy of each identical string, Java caches small <code>Integer</code> objects, and
            game engines draw a forest of one tree mesh with per-tree positions (instancing). All are flyweights.
          </Callout>
          <Callout kind="warn">
            Measure first. Flyweight trades simple objects for a factory and split state. It pays off with tens of thousands
            of objects, not with a few hundred.
          </Callout>
        </div>
      </LessonSection>
    </>
  );
}
