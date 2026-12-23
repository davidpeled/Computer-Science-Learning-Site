import type { Topic } from "@cs/kernel";
import type { AutomataCategory } from "@cs/automata-shared";
import { formalLanguages } from "@cs/lesson-formal-languages";
import { dfa } from "@cs/lesson-dfa";
import { nfa } from "@cs/lesson-nfa";
import { subsetConstruction } from "@cs/lesson-subset-construction";
import { dfaMinimization } from "@cs/lesson-dfa-minimization";
import { thompsonConstruction } from "@cs/lesson-thompson-construction";
import { pumpingLemma } from "@cs/lesson-pumping-lemma";
import { pushdownAutomata } from "@cs/lesson-pushdown-automata";
import { cykParsing } from "@cs/lesson-cyk-parsing";
import { abstractSyntaxTree } from "@cs/lesson-abstract-syntax-tree";
import { cflPumpingLemma } from "@cs/lesson-cfl-pumping-lemma";
import { turingMachine } from "@cs/lesson-turing-machine";
import { decidableLanguages } from "@cs/lesson-decidable-languages";
import { reductions } from "@cs/lesson-reductions";
import { ricesTheorem } from "@cs/lesson-rices-theorem";
import { chomskyHierarchy } from "@cs/lesson-chomsky-hierarchy";
import { productConstruction } from "@cs/lesson-product-construction";
// @new-topic-import

/** Lessons readers can see. Move a topic here from `drafts` when it is ready. */
const published: Topic<AutomataCategory>[] = [
  formalLanguages,
  chomskyHierarchy,
  dfa,
  nfa,
  subsetConstruction,
  dfaMinimization,
  productConstruction,
  thompsonConstruction,
  pumpingLemma,
  pushdownAutomata,
  cykParsing,
  abstractSyntaxTree,
  cflPumpingLemma,
  turingMachine,
  decidableLanguages,
  reductions,
  ricesTheorem,
];

/**
 * Work in progress, in `pnpm dev` only. Production builds drop this list and the
 * lesson code behind it. `pnpm new:topic automata <category> <slug> "<Title>"` adds lessons here.
 */
const drafts: Topic<AutomataCategory>[] = [
  // @new-topic
];

/** Every automata lesson, in reading order within its category. */
export const automataTopics: Topic<AutomataCategory>[] = import.meta.env.DEV
  ? [...published, ...drafts.map((topic) => ({ ...topic, status: "draft" as const }))]
  : published;
