import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-thompson-construction-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "automata",
  slug: "thompson-construction",
  title: "Regex to NFA: Thompson's construction",
  sections: [
    "The idea",
    "The four rules",
    "Watch (a|b)*b get built",
    "Run the result",
    "Where it shows up",
  ],
  players: [
    { label: "Thompson's construction for (a|b)*b, step by step", steps: 8 },
    { label: "The NFA for (a|b)*b reading ab, step by step", steps: 4 },
  ],
});
