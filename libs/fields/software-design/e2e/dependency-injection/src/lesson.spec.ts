import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-dependency-injection-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "software-design",
  slug: "dependency-injection",
  title: "Dependency Injection",
  sections: [
    "The idea",
    "Watch it work",
    "Using it",
  ],
  players: [
    { label: "OrderService built with a SQL adapter, then with a fake, step by step", steps: 11 },
  ],
});
