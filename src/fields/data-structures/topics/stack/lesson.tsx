import { Callout, KeyIdea, LessonSection, Prose } from "@/design-system";
import { LinearPlayground } from "../../components/linear-playground";
import { LinearVisualizer } from "../../visuals/linear-visualizer";
import { SOURCE } from "./source";
import { record } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Picture a stack of pancakes. Each new pancake lands on top. When you want one, you take it from the top too.
            You would never pull one out of the middle: the whole pile would slide.
          </p>
          <p>
            That is a <strong>stack</strong>. It allows exactly two things: <code>push</code> puts an item on the top, and{" "}
            <code>pop</code> takes the top item off. A third, <code>peek</code>, looks at the top without taking it.
          </p>
          <p>
            Because only the top is reachable, the item you added <em>last</em> is the first one to come off. People call
            that <strong>LIFO</strong>: last in, first out.
          </p>
        </Prose>
        <KeyIdea className="mt-6">A stack only touches its top: the last item in is the first item out.</KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it work">
        <Prose>
          <p>
            Pancakes wait on the left, the stack grows in the middle, and popped pancakes land on the right. Follow
            pancake <code>A</code>: it goes on first, so it is the last one that could ever come off.
          </p>
        </Prose>
        <LinearVisualizer
          kind="stack"
          label="A stack of pancakes, step by step"
          timeline={TIMELINE}
          code={{ source: SOURCE, lang: "typescript" }}
        />
      </LessonSection>

      <LessonSection id="try" step={3} title="Try it yourself">
        <Prose>
          <p>
            Push a few pancakes, then pop them. They come back in the opposite order. Try{" "}
            <code>pop()</code> on an empty stack too: a real stack has to decide what happens, here it returns{" "}
            <code>undefined</code>.
          </p>
        </Prose>
        <div className="mt-6">
          <LinearPlayground kind="stack" labels={["A", "B", "C", "D", "E", "F", "G", "H"]} />
        </div>
      </LessonSection>

      <LessonSection id="cost" step={4} title="How fast is it?">
        <Prose>
          <p>
            Push, pop and peek only ever touch the top, so each takes the same tiny amount of time no matter how tall the
            stack is: <strong>O(1)</strong>. That is the whole reason to use one. Looking for a pancake in the middle is
            the thing a stack deliberately does not offer.
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="when" step={5} title="Where you meet it">
        <Prose>
          <ul>
            <li>
              <strong>Undo.</strong> Every edit is pushed. Undo pops the latest one.
            </li>
            <li>
              <strong>The call stack.</strong> Each function call is pushed with its variables, and a return pops it. This
              is also why endless recursion ends in a &ldquo;stack overflow&rdquo;.
            </li>
            <li>
              <strong>Back button.</strong> Pages you visit are pushed, and Back pops the current one.
            </li>
            <li>
              <strong>Matching brackets.</strong> Push every opening bracket, pop on each closing one, and the popped
              bracket has to match.
            </li>
          </ul>
        </Prose>
        <Callout kind="tip" className="mt-6">
          In JavaScript an array already works as a stack: <code>push()</code> and <code>pop()</code> both work at the end,
          which is the cheap end.
        </Callout>
      </LessonSection>
    </>
  );
}
