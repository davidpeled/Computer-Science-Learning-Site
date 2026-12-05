import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-class-exptime-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "complexity",
  slug: "class-exptime",
  title: "EXPTIME: exponential time",
  sections: [
    "The idea",
    "Watch a game get solved",
    "What 2ⁿ means",
    "Where EXPTIME sits",
  ],
  players: [
    { label: "Solving a game backward, step by step", steps: 10 },
    { label: "EXPTIME on the map, step by step", steps: 4 },
  ],
});
