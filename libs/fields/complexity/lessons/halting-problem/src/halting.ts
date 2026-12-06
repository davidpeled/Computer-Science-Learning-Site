/**
 * A runnable twin of the argument the lesson shows. A program is a generator that yields once per step, so a test
 * can run it for a bounded number of steps. `paradoxFor` builds the lesson's paradox around any claimed decider,
 * and the test checks that it defeats every one of them.
 */
export type Decider = (program: string, input: string) => boolean;
export type Program = (input: string) => Generator<void, void, void>;

/** The paradox program's own text, as `paradox.toString()` would give it. */
export const PARADOX_SOURCE = `function paradox(program) {
  if (halts(program, program)) {
    while (true) {}
  }
}`;

export function paradoxFor(halts: Decider): Program {
  return function* paradox(program: string) {
    if (halts(program, program)) {
      while (true) yield;
    }
  };
}

/** Run a program for at most `budget` steps. */
export function run(program: Program, input: string, budget: number): "stopped" | "still running" {
  const steps = program(input);
  for (let i = 0; i < budget; i++) if (steps.next().done) return "stopped";
  return "still running";
}

/** Some honest attempts at `halts`. Each one is defeated by the paradox built around it. */
export const CANDIDATES: Record<string, Decider> = {
  "always yes": () => true,
  "always no": () => false,
  "a loop with no exit never stops": (program) => !program.includes("while (true)"),
  "short programs stop": (program) => program.length < 200,
};
