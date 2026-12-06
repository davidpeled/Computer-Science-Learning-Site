import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-class-nl-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "complexity",
  slug: "class-nl",
  title: "NL: guessing in logarithmic space",
  sections: [
    "The idea",
    "Watch two series of guesses",
    "What guessing buys, and what it does not",
    "Where NL sits",
  ],
  players: [
    { label: "Reachability by guessing, step by step", steps: 10 },
    { label: "NL on the map, step by step", steps: 4 },
  ],
});
