import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-class-p-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "complexity",
  slug: "class-p",
  title: "P: solvable in polynomial time",
  sections: [
    "The idea",
    "Watch a problem in P",
    "Where P sits",
    "Polynomial in what?",
  ],
  players: [
    { label: "2-coloring in polynomial time, step by step", steps: 8 },
    { label: "P on the map, step by step", steps: 5 },
  ],
});
