import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-predicate-proofs-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "logic",
  slug: "predicate-proofs",
  title: "Proofs with quantifiers",
  sections: [
    "The idea",
    "Substitution and capture",
    "The rules",
    "A proof with quantifiers",
    "Sound, complete, compact, undecidable",
    "Using it well",
  ],
  players: [
    { label: "Substituting z, then y, for x in L(0,x) → ∃y L(x,y)", steps: 8 },
    { label: "Checking a proof with quantifiers, line by line", steps: 10 },
  ],
});
