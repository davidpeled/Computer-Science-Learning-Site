import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-structure-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "software-design",
  slug: "structure",
  title: "Structure",
  sections: [
    "Separate rules from tools",
    "Inside one bounded context",
    "Dependencies point inward",
    "Where interfaces live with DI",
    "Follow one request",
    "Make the boundaries useful",
  ],
  players: [
    { label: "Add an order line across domain, application and infrastructure", steps: 7 },
  ],
});
