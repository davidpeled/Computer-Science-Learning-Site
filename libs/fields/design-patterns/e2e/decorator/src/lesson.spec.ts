import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-decorator-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "design-patterns",
  slug: "decorator",
  title: "Decorator",
  sections: [
    "The idea",
    "The shape of it",
    "Watch it work: a coffee",
    "Order one yourself",
    "The same idea in real code",
    "Using it",
  ],
  players: [
    { label: "Decorator pattern in a coffee order, step by step", steps: 11 },
    { label: "Decorator pattern in an HTTP client, step by step", steps: 12 },
  ],
});
