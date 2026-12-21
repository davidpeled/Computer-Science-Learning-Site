import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-code-generation-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "compilation",
  slug: "code-generation",
  title: "Code generation",
  sections: [
    "The idea",
    "Watch it generate",
    "How getReg chooses",
    "Beyond one block",
  ],
  players: [
    { label: "Generating code for a block with three registers", steps: 13 },
  ],
});
