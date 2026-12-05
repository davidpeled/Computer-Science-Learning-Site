import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-heap-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "data-structures",
  slug: "heap",
  title: "Heap and priority queue",
  sections: [
    "The idea",
    "A tree with no pointers",
    "Push: add at the bottom, sift up",
    "Pop: take the top, sift down",
    "How fast is it?",
    "Where you meet it",
  ],
  players: [
    { label: "Pushing seven values into a min-heap, step by step", steps: 20 },
    { label: "Popping the two smallest values from a min-heap, step by step", steps: 10 },
  ],
});
