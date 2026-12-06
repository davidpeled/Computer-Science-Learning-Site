import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-big-o-notation-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "complexity",
  slug: "big-o-notation",
  title: "Big O and little o",
  sections: [
    "Why not use a stopwatch?",
    "Big O: an upper bound",
    "Little o: strictly slower",
    "The whole family",
    "The growth rates you will meet",
  ],
  players: [
    { label: "Big O, step by step", steps: 7 },
    { label: "Little o, step by step", steps: 6 },
  ],
});
