import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-second-order-logic-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "logic",
  slug: "second-order-logic",
  title: "Many-sorted and second-order logic",
  sections: [
    "The idea",
    "Many-sorted logic",
    "Quantifying over sets",
    "The price",
    "Using it well",
  ],
  players: [
    { label: "Deciding whether g is reachable from a with a set quantifier, step by step", steps: 6 },
  ],
});
