import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-compiler-phases-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "compilation",
  slug: "compiler-phases",
  title: "The phases of a compiler",
  sections: [
    "The idea",
    "One statement, six phases",
    "What each phase hands on",
    "Front end and back end",
    "Where you meet it",
  ],
  players: [
    { label: "One statement through the phases of a compiler", steps: 11 },
  ],
});
