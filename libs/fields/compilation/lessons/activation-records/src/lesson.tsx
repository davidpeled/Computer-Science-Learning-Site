import { Callout, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { FactTable, TraceVisualizer } from "@cs/compilation-shared";
import { PROGRAM_SOURCE } from "./source";
import { ARGUMENT, recordCalls, SHAPE } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const RUN = recordCalls();

const FIELDS: [string, string][] = [
  ["Actual parameters", "The arguments, n here. Often passed in registers instead, when there are few."],
  ["Returned value", "Where the callee leaves its result for the caller. Usually a register too."],
  ["Control link", "The caller's record: where the stack goes back to on return."],
  ["Access link", "The record of the enclosing function, for languages with nested functions."],
  ["Saved machine status", "The return address and the registers the callee must restore."],
  ["Local data and temporaries", "The function's own variables, and the temporaries the compiler made up."],
];

const SEQUENCE: [string, string][] = [
  ["Caller", "Evaluates the arguments and puts them in the new record; saves the return address; jumps to the callee."],
  ["Callee, on entry", "Saves the registers it will use; makes room for its locals and temporaries (moves the stack pointer)."],
  ["Callee, on return", "Puts the result where the caller expects it; restores the registers and the stack pointer; jumps to the return address."],
  ["Caller, after", "Takes the result, and carries on as if the call were one instruction."],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Every time a function is called, it needs somewhere to keep its arguments, its local variables, and a note of
            where to go back to when it is done. A recursive function needs one such place per call that is still running,
            since each call has its own n. That place is an <strong>activation record</strong>, or <strong>stack frame</strong>.
          </p>
          <p>
            Calls end in the reverse order they began: the last one called is the first to return. So records can live on a{" "}
            <TextLink to="/data-structures/stack">stack</TextLink>, the <strong>run-time stack</strong>: push one on every
            call, pop it on every return. Allocation and freeing cost one addition to the stack pointer each.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          The compiler decides the layout of every function's record, so the generated code reaches a local variable at a
          fixed offset from the top of the stack, without ever knowing how deep the stack is.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch the stack">
        <Prose className="mb-6">
          <p>
            main calls fact({ARGUMENT}). The stack grows upwards, the table shows each record's fields, and the column of a
            popped record is dimmed:
          </p>
        </Prose>
        <TraceVisualizer label={`The run-time stack while computing fact(${ARGUMENT})`} shape={SHAPE} timeline={RUN} code={{ source: PROGRAM_SOURCE, lang: "typescript", label: "fact.ts" }} />
        <Callout kind="note" className="mt-6">
          “return to” is the return address, the point in the caller where execution resumes: □ marks the hole the result
          will fill. A stack overflow is this stack running out of room, which deep or endless recursion does quickly.
        </Callout>
      </LessonSection>

      <LessonSection id="layout" step={3} title="What is in a record">
        <Prose className="mb-6">
          <p>The textbook's general layout of an activation record has six parts. Real compilers drop any a function does not need.</p>
        </Prose>
        <FactTable head={["Field", "What it holds"]} rows={FIELDS} />
      </LessonSection>

      <LessonSection id="sequence" step={4} title="The calling sequence">
        <Prose className="mb-6">
          <p>
            Building and dismantling a record is split between caller and callee by a fixed convention, the{" "}
            <strong>calling sequence</strong>. Every function compiled with the same convention can call every other one,
            which is how a program calls a library compiled years before.
          </p>
        </Prose>
        <FactTable head={["Who", "Does"]} rows={SEQUENCE} />
        <Callout kind="tip" className="mt-6">
          A debugger's backtrace is a walk along the control links, from the top record down to main. And a tail call, a call
          that is the very last thing a function does, needs no new record: the compiler can reuse the caller's, which turns
          recursion into a loop.
        </Callout>
      </LessonSection>

      <LessonSection id="heap" step={5} title="When the stack is not enough">
        <Prose>
          <p>
            A record can be popped only because nothing refers to it after the call ends. Data that must outlive the call that
            made it, such as an object returned to the caller or a closure that captures a local, goes on the{" "}
            <strong>heap</strong> instead, freed by hand or by a garbage collector. A language with nested functions also needs{" "}
            <strong>access links</strong>, from a function's record to the record of the function it is written inside, to
            reach that function's variables.
          </p>
        </Prose>
      </LessonSection>
    </>
  );
}
