import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-basic-blocks-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "compilation",
  slug: "basic-blocks",
  title: "Basic blocks and flow graphs",
  sections: [
    "The idea",
    "Finding the leaders",
    "Joining them into a flow graph",
    "What blocks are for",
  ],
  players: [
    { label: "Cutting the code into basic blocks", steps: 12 },
    { label: "Building the flow graph of the blocks", steps: 9 },
  ],
});
