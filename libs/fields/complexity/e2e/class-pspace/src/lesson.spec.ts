import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-class-pspace-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "complexity",
  slug: "class-pspace",
  title: "PSPACE: polynomial space",
  sections: [
    "The idea",
    "Watch a formula get evaluated",
    "Problems in PSPACE",
    "Where PSPACE sits",
  ],
  players: [
    { label: "Evaluating a quantified formula, step by step", steps: 7 },
    { label: "PSPACE on the map, step by step", steps: 4 },
  ],
});
