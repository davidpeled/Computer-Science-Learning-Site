import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-union-find-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "data-structures",
  slug: "union-find",
  title: "Union-find",
  sections: [
    "The idea",
    "Watch groups merge",
    "Use it: the cheapest network",
    "How fast is it?",
    "Where you meet it",
  ],
  players: [
    { label: "Union-find: union, find and path compression, step by step", steps: 12 },
    { label: "Kruskal's algorithm with union-find, step by step", steps: 9 },
  ],
});
