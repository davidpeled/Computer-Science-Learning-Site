import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-complexity-classes-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "complexity",
  slug: "complexity-classes",
  title: "What a complexity class is",
  sections: [
    "From programs to problems",
    "Why polynomial is the line",
    "The map",
    "What is proven and what is open",
  ],
  players: [
    { label: "The classes, step by step", steps: 11 },
  ],
});
