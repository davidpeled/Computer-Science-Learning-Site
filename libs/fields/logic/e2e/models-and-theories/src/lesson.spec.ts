import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-models-and-theories-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "logic",
  slug: "models-and-theories",
  title: "Theories and their models",
  sections: [
    "The idea",
    "Checking a structure",
    "Which structures are models",
    "Four ideas of model theory",
    "Using it well",
  ],
  players: [
    { label: "Checking whether G is a model of T, step by step", steps: 9 },
  ],
});
