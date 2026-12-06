import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-nfa-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "automata",
  slug: "nfa",
  title: "Nondeterministic finite automata",
  sections: [
    "The idea",
    "Watch it follow every guess",
    "Free moves: ε",
    "No more powerful than a DFA",
  ],
  players: [
    { label: "The NFA reading abab, step by step", steps: 6 },
    { label: "An NFA with ε-moves reading ab, step by step", steps: 5 },
  ],
});
