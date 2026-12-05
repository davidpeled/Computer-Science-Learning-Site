import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-chain-of-responsibility-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "design-patterns",
  slug: "chain-of-responsibility",
  title: "Chain of Responsibility",
  sections: [
    "The idea",
    "The shape of it",
    "Watch it work",
    "Try it yourself",
    "Using it",
  ],
  players: [
    { label: "Chain of Responsibility in a signup validator, step by step", steps: 9 },
  ],
});
