import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-three-address-code-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "compilation",
  slug: "three-address-code",
  title: "Three-address code",
  sections: [
    "The idea",
    "Flattening an expression",
    "Conditions become jumps",
    "Where it goes next",
  ],
  players: [
    { label: "Translating a = b * -c + b * -c into three-address code", steps: 13 },
    { label: "Translating the condition with backpatching", steps: 12 },
  ],
});
