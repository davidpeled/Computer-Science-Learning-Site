import { defineField } from "@cs/kernel";
import { automataCategories } from "@cs/automata-shared";
import { automataTopics } from "./topics";

export const automata = defineField({
  slug: "automata",
  title: "Automata",
  tagline: "Automata and formal languages: tiny machines that read a string one symbol at a time, and the languages they can and cannot recognize.",
  description:
    "Every regex you write, every tokenizer and every protocol state machine is a finite automaton in disguise. This field builds them from the ground up: what a language is, how a machine reads a string and decides whether it belongs, how one kind of machine turns into another, and how to prove that some languages are out of reach. Each lesson runs a real machine on a real input, one symbol at a time.",
  hue: 300,
  categories: automataCategories,
  topics: automataTopics,
});
