import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-type-checking-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "compilation",
  slug: "type-checking",
  title: "Type checking",
  sections: [
    "The idea",
    "Inserting a conversion",
    "Rejecting a program",
    "Which declaration?",
    "Types beyond numbers",
  ],
  players: [
    { label: "Type checking pos = init + rate * 60", steps: 7 },
    { label: "Type checking count = total / 2.5", steps: 5 },
    { label: "Looking names up through nested blocks", steps: 10 },
  ],
});
