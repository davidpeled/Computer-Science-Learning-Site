import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-graph-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "data-structures",
  slug: "graph",
  title: "Graph",
  sections: [
    "The idea",
    "Watch it being built",
    "The other way: a matrix",
    "How fast is it?",
    "Where you meet it",
  ],
  players: [
    { label: "Building a graph's adjacency list edge by edge, then querying it, step by step", steps: 12 },
  ],
});
