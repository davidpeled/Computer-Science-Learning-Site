import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-np-complete-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "complexity",
  slug: "np-complete",
  title: "NP-complete",
  sections: [
    "The idea",
    "Watch a formula become a graph",
    "One family",
    "Proving a problem NP-complete",
  ],
  players: [
    { label: "SAT to Clique, step by step", steps: 8 },
    { label: "NP-complete problems on the map, step by step", steps: 4 },
  ],
});
