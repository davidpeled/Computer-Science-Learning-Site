import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-design-system-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "software-design",
  slug: "design-system",
  title: "Design system",
  sections: [
    "The idea",
    "Watch it work",
    "Using it",
  ],
  players: [
    { label: "Tokens, a Button and two screens, and a rebrand, step by step", steps: 9 },
  ],
});
