import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-formal-languages-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "automata",
  slug: "formal-languages",
  title: "Alphabets, strings and languages",
  sections: [
    "The idea",
    "All the strings, in order",
    "A machine that decides",
    "Building languages from languages",
    "The Chomsky hierarchy",
  ],
  players: [
    { label: "Σ* in order, step by step", steps: 8 },
    { label: "Deciding abab, step by step", steps: 6 },
  ],
});
