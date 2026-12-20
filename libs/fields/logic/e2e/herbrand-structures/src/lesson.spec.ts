import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-herbrand-structures-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "logic",
  slug: "herbrand-structures",
  title: "Herbrand structures",
  sections: [
    "The idea",
    "The least model of a set of rules",
    "Databases are Herbrand structures",
    "Herbrand's theorem",
    "Using it well",
  ],
  players: [
    { label: "Computing the least Herbrand model of the ancestor rules, round by round", steps: 5 },
  ],
});
