import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-activation-records-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "compilation",
  slug: "activation-records",
  title: "Activation records",
  sections: [
    "The idea",
    "Watch the stack",
    "What is in a record",
    "The calling sequence",
    "When the stack is not enough",
  ],
  players: [
    { label: "The run-time stack while computing fact(3)", steps: 12 },
  ],
});
