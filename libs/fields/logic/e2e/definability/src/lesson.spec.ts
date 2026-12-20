import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-definability-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "logic",
  slug: "definability",
  title: "Definability",
  sections: [
    "The idea",
    "Watch it work",
    "What first-order logic cannot define",
    "Definability in arithmetic",
    "Using it well",
  ],
  players: [
    { label: "Defining sets in a path, and the symmetry that rules one out, step by step", steps: 7 },
  ],
});
