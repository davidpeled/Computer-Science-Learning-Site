import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-graph-coloring-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "algorithms",
  slug: "graph-coloring",
  title: "Graph coloring",
  sections: [
    "The idea",
    "Watch it work",
    "Why order matters",
    "How fast is it?",
    "When to use it",
  ],
  players: [
    { label: "Welsh-Powell coloring of an exam timetable, step by step", steps: 9 },
  ],
});
