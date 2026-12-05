import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-binary-search-tree-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "data-structures",
  slug: "binary-search-tree",
  title: "Binary search tree",
  sections: [
    "The idea",
    "Search: one path down",
    "Insert: search, then fill the gap",
    "Delete: three cases",
    "Order of arrival decides the shape",
    "How fast is it?",
    "When to use it",
  ],
  players: [
    { label: "Searching a binary search tree for 5 and for 9, step by step", steps: 9 },
    { label: "Inserting nine keys into a binary search tree, step by step", steps: 11 },
    { label: "Deleting a leaf, a node with one child and the root from a binary search tree, step by step", steps: 10 },
  ],
});
