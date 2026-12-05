import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-binary-search-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "algorithms",
  slug: "binary-search",
  title: "Binary search",
  sections: [
    "The idea",
    "A real use: finding the commit that broke the build",
    "The same thing on a plain list",
    "How fast is it?",
    "When to use it",
  ],
  players: [
    { label: "git bisect, step by step", steps: 10 },
    { label: "Binary search for 47, step by step", steps: 9 },
  ],
});
