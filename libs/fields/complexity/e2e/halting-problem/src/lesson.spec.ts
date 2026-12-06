import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-halting-problem-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "complexity",
  slug: "halting-problem",
  title: "Halting problem",
  sections: [
    "The idea",
    "Watch the contradiction",
    "Why running it does not settle it",
    "Beyond every class",
    "What it means for your code",
  ],
  players: [
    { label: "The halting problem: the paradox program, step by step", steps: 9 },
    { label: "Undecidable problems on the map, step by step", steps: 5 },
  ],
});
