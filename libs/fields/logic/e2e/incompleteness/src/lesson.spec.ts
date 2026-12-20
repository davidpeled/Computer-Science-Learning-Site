import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-incompleteness-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "logic",
  slug: "incompleteness",
  title: "Gödel's incompleteness theorem",
  sections: [
    "The idea",
    "Formulas as numbers",
    "The diagonal",
    "Why G cannot be proved",
    "Using it well",
  ],
  players: [
    { label: "Giving ¬(0=S0) its Gödel number, symbol by symbol", steps: 9 },
    { label: "Building a sentence that says “I am not provable” by the diagonal, step by step", steps: 6 },
  ],
});
