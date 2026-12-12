import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-decidable-languages-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "automata",
  slug: "decidable-languages",
  title: "Decidable and recognizable languages",
  sections: ["The idea", "A recognizer that never says no", "Turning it into a decider", "Two recognizers make a decider", "Where languages land"],
  players: [
    { label: "A recognizer for strings with a 1, running on 000, step by step", steps: 7 },
    { label: "A decider for strings with a 1, running on 000, step by step", steps: 5 },
    { label: "Deciding with two recognizers in turns, step by step", steps: 11 },
  ],
});
