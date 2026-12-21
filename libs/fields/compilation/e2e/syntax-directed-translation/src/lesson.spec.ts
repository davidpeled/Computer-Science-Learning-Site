import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-syntax-directed-translation-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "compilation",
  slug: "syntax-directed-translation",
  title: "Syntax-directed translation",
  sections: [
    "The idea",
    "Synthesized attributes flow up",
    "Inherited attributes flow down",
    "Evaluation order",
  ],
  players: [
    { label: "Annotating the parse tree of 3 * 5 + 4, bottom-up", steps: 10 },
    { label: "Passing the type of float a, b, c down to the names", steps: 9 },
  ],
});
