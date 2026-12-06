import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-subset-construction-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "automata",
  slug: "subset-construction",
  title: "NFA to DFA: the subset construction",
  sections: [
    "The idea",
    "Watch the DFA get built",
    "The result as a table",
    "What it costs",
  ],
  players: [
    { label: "The subset construction, step by step", steps: 12 },
  ],
});
