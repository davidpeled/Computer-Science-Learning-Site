import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-logarithmic-space-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "complexity",
  slug: "logarithmic-space",
  title: "Logarithmic memory O(log n)",
  sections: [
    "The idea",
    "Watch the memory",
    "Where you meet it",
  ],
  players: [
    { label: "Counting the stack frames of a recursive binary search", steps: 11 },
  ],
});
