import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-data-flow-analysis-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "compilation",
  slug: "data-flow-analysis",
  title: "Data-flow analysis",
  sections: [
    "The idea",
    "Watch it reach a fixpoint",
    "What liveness is for",
    "One framework, many analyses",
  ],
  players: [
    { label: "Computing the live variables of the loop, round by round", steps: 14 },
  ],
});
