import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-ll1-parsing-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "compilation",
  slug: "ll1-parsing",
  title: "LL(1) parsing",
  sections: [
    "The idea",
    "Watch it parse",
    "Filling the table",
    "Finding a syntax error",
    "Making a grammar LL(1)",
  ],
  players: [
    { label: "Parsing id + id * id with the LL(1) table", steps: 17 },
    { label: "Parsing id + * id, which has an error", steps: 8 },
  ],
});
