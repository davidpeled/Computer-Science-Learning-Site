import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-proof-by-induction-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "logic",
  slug: "proof-by-induction",
  title: "Proof by induction",
  sections: [
    "The idea",
    "Watch it climb the numbers",
    "Trees, lists and anything made of parts",
    "When it goes wrong",
    "Using it well",
  ],
  players: [
    { label: "Proving that the first n odd numbers add up to n², step by step", steps: 8 },
    { label: "Proving that a tree has one more leaf than inner nodes, step by step", steps: 9 },
  ],
});
