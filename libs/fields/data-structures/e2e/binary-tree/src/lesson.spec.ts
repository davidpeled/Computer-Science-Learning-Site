import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-binary-tree-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "data-structures",
  slug: "binary-tree",
  title: "Binary tree",
  sections: [
    "The idea",
    "Shape matters",
    "Watch it walk",
    "A real example: an expression",
    "Try it yourself",
    "How fast is it?",
    "Where you meet it",
  ],
  players: [
    { label: "A binary tree walked in pre-order, step by step", steps: 9 },
    { label: "Evaluating (2 + 3) * (8 - 4) as an expression tree, step by step", steps: 9 },
  ],
});
