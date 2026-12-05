import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-class-l-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "complexity",
  slug: "class-l",
  title: "L: logarithmic space",
  sections: [
    "The idea",
    "Watch the memory stay small",
    "Problems in L",
    "Where L sits",
  ],
  players: [
    { label: "Balanced brackets in logarithmic space, step by step", steps: 14 },
    { label: "L on the map, step by step", steps: 4 },
  ],
});
