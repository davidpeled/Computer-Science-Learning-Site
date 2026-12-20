import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-formal-proofs-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "logic",
  slug: "formal-proofs",
  title: "Formal proofs",
  sections: [
    "The idea",
    "The rules",
    "A first proof: p → p",
    "Proving from hypotheses",
    "Using it well",
  ],
  players: [
    { label: "Checking a proof of p → p, line by line", steps: 7 },
    { label: "The deduction theorem, rewriting a proof line by line", steps: 7 },
  ],
});
