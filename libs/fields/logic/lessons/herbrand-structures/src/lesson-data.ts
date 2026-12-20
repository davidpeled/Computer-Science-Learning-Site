/** The constants of the language: the people in a small family database. */
export const PEOPLE = ["ann", "bob", "cy", "dee"] as const;
export type Person = (typeof PEOPLE)[number];
export type Pair = [Person, Person];

/** The facts: Parent(ann, bob), Parent(bob, cy), Parent(cy, dee). */
export const PARENT: Pair[] = [
  ["ann", "bob"],
  ["bob", "cy"],
  ["cy", "dee"],
];
