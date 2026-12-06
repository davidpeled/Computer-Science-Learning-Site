import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-dfa-minimization-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "automata",
  slug: "dfa-minimization",
  title: "DFA minimization",
  sections: [
    "The idea",
    "Watch the groups split",
    "Merge each group",
    "In practice",
  ],
  players: [
    { label: "Refining the groups, step by step", steps: 9 },
    { label: "The minimal DFA reading bab, step by step", steps: 5 },
  ],
});
