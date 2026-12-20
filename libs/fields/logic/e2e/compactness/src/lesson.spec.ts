import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-compactness-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "logic",
  slug: "compactness",
  title: "Compactness",
  sections: [
    "The idea",
    "Watch it work",
    "Compactness from completeness",
    "What it is good for",
    "Using it well",
  ],
  players: [
    { label: "Searching an infinite set of formulas for an assignment, step by step", steps: 12 },
  ],
});
