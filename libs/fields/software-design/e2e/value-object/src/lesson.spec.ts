import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-value-object-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "software-design",
  slug: "value-object",
  title: "Value object",
  sections: [
    "The idea",
    "Watch it work",
    "Using it",
  ],
  players: [
    { label: "A Money value object: equal by value, never changed, rejecting wrong currency, step by step", steps: 7 },
  ],
});
