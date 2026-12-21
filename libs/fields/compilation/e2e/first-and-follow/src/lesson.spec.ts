import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-first-and-follow-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "compilation",
  slug: "first-and-follow",
  title: "FIRST and FOLLOW",
  sections: [
    "The idea",
    "Computing FIRST",
    "Computing FOLLOW",
    "What the sets are for",
  ],
  players: [
    { label: "Computing the FIRST sets, round by round", steps: 13 },
    { label: "Computing the FOLLOW sets, round by round", steps: 13 },
  ],
});
