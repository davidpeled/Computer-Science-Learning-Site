/** Questions a tool might ask about a program, for the "does Rice apply?" quiz. */
export interface RiceQuestion {
  id: string;
  question: string;
  decidable: boolean;
  /** Why, in a sentence or two: names whether Rice's theorem applies and which condition decides it. */
  why: string;
}

export const QUESTIONS: RiceQuestion[] = [
  {
    id: "hello",
    question: "Does the program accept the input hello?",
    decidable: false,
    why: "Rice applies: it is a question about the language (is hello in it?), and some programs accept hello while others do not.",
  },
  {
    id: "lines",
    question: "Is the program longer than 100 lines?",
    decidable: true,
    why: "Rice does not apply: it is about how the program is written, not what it accepts. Two programs with the same language can have different lengths. Count the lines.",
  },
  {
    id: "nonempty",
    question: "Does the program accept at least one string?",
    decidable: false,
    why: "Rice applies: it is a property of the language (is it non-empty?), true for some programs and false for others.",
  },
  {
    id: "steps",
    question: "Does the program run for more than 1000 steps on the empty input?",
    decidable: true,
    why: "Rice does not apply: two programs with the same language can run for different times. Run it for 1001 steps and see whether it is still going.",
  },
  {
    id: "regular",
    question: "Is the language the program accepts regular?",
    decidable: false,
    why: "Rice applies: it is a property of the language, and some programs accept regular languages while others accept 0ⁿ1ⁿ.",
  },
  {
    id: "recognizable",
    question: "Is the language the program accepts recognizable?",
    decidable: true,
    why: "It is a property of the language, but a trivial one: every program's language is recognizable, by that very program. The answer is always yes, and a decider can just say so.",
  },
];
