import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-soundness-and-completeness-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "logic",
  slug: "soundness-and-completeness",
  title: "Soundness and completeness",
  sections: [
    "The idea",
    "Soundness",
    "Completeness",
    "What follows",
    "Using it well",
  ],
  players: [
    { label: "Checking a proof against every row of the truth table", steps: 10 },
    { label: "Kalmár's argument proving (p → q) → (¬q → ¬p), step by step", steps: 8 },
  ],
});
