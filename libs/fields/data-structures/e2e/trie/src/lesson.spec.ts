import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-trie-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "data-structures",
  slug: "trie",
  title: "Trie",
  sections: [
    "The idea",
    "Building it",
    "Looking things up",
    "How fast is it?",
    "When to use it",
  ],
  players: [
    { label: "Inserting six words into a trie, step by step", steps: 8 },
    { label: "Looking up words and a prefix in a trie, step by step", steps: 10 },
  ],
});
