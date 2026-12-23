import { defineField } from "@cs/kernel";
import { formalVerificationCategories } from "@cs/formal-verification-shared";
import { formalVerificationTopics } from "./topics";

export const formalVerification = defineField({
  slug: "formal-verification",
  title: "Formal Verification",
  tagline: "Prove that a program is right for every input and every order of events, instead of testing a few.",
  description: "A test checks one run. Formal verification checks all of them, with a proof or with a search that leaves nothing out. This section starts with why that is needed and how a program becomes something you can search, then follows both ways of doing it: proving code right with preconditions, invariants and solvers, and model checking, where a machine looks through every run for one that breaks the rule.",
  hue: 324,
  categories: formalVerificationCategories,
  topics: formalVerificationTopics,
});
