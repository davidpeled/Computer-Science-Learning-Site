import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-lr-parsing-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "compilation",
  slug: "lr-parsing",
  title: "LR parsing",
  sections: [
    "The idea",
    "Watch it parse",
    "Where the states come from",
    "Finding a syntax error",
    "SLR, LR(1) and LALR",
  ],
  players: [
    { label: "Parsing id * id + id with the SLR table", steps: 14 },
    { label: "Parsing id + ), which has an error", steps: 6 },
  ],
});
