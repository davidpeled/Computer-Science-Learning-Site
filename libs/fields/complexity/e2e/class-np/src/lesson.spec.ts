import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-class-np-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "complexity",
  slug: "class-np",
  title: "NP: checkable in polynomial time",
  sections: [
    "The idea",
    "Watch a certificate get checked",
    "Certificates everywhere",
    "Where NP sits",
  ],
  players: [
    { label: "Checking a 3-coloring, step by step", steps: 11 },
    { label: "NP on the map, step by step", steps: 5 },
  ],
});
