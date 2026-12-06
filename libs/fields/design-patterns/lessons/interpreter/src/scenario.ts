import { createRecorder, diagramFrame, type DiagramFrame, type Timeline } from "@cs/visualization";
import { lineOf, type PatternProfile } from "@cs/design-patterns-shared";
import source from "./rules.ts?raw";

export const profile: PatternProfile = {
  intent: "Represent each rule of a small language as a class, so a sentence becomes a tree of objects that can evaluate itself.",
  problem:
    "Product managers want to switch a feature on for some users with rules like \"country = FR and age >= 18 or plan = pro\", and change them without a release. Hard-coding each rule as an if statement needs a deploy every time, and a pile of string checks spread through the code cannot combine conditions safely.",
  solution:
    "Give each grammar rule a class with one method, matches(user). Simple conditions (Is, AtLeast) are terminals; And and Or hold two smaller rules and combine their answers. A small parser turns the text into a tree of these objects once; evaluating a user is one call on the root, which asks its children.",
  participants: [
    { name: "Abstract expression (Rule)", role: "The one method every part of the language offers: matches(user)." },
    { name: "Terminal expressions (Is, AtLeast)", role: "The smallest sentences. They answer by looking at the context directly." },
    { name: "Non-terminal expressions (And, Or)", role: "Hold smaller expressions and combine their answers, which makes the language recursive." },
    { name: "Context (User)", role: "The facts the sentence is evaluated against." },
    { name: "Client and parser", role: "Turn text into the tree once, then call matches on its root for each user." },
  ],
  useWhen: [
    "Users or admins need a small language of their own: feature-flag targeting, search filters, pricing or discount rules, permission policies.",
    "The grammar is small and stable, and evaluating it clearly matters more than speed.",
  ],
  avoidWhen: [
    "The language is large or keeps growing. Use a parser generator, or embed an existing language or rules engine.",
    "Speed matters at scale. Walking a tree of objects is slower than compiled code or a lookup table.",
  ],
  related: ["composite", "visitor"],
};

const LINES = {
  rule: [lineOf(source, "export interface Rule"), lineOf(source, "matches(user: User): boolean;")],
  is: [lineOf(source, "export class Is implements Rule"), lineOf(source, "return String(user[this.field]) === this.value")],
  atLeast: [lineOf(source, "export class AtLeast implements Rule"), lineOf(source, "return Number(user[this.field]) >= this.min")],
  and: [lineOf(source, "export class And implements Rule"), lineOf(source, "return this.left.matches(user) && this.right.matches(user)")],
  andCall: lineOf(source, "return this.left.matches(user) && this.right.matches(user)"),
  or: [lineOf(source, "export class Or implements Rule"), lineOf(source, "return this.left.matches(user) || this.right.matches(user)")],
  orCall: lineOf(source, "return this.left.matches(user) || this.right.matches(user)"),
  parse: [lineOf(source, "export function parse(text: string): Rule"), lineOf(source, 'return text.split(" or ")')],
};

/** The rule and the user in the walkthrough. The test evaluates them with the real code. */
export const SENTENCE = "country = FR and age >= 18 or plan = pro";
export const USER = { country: "FR", age: 16, plan: "pro" };

export function record(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "flags", label: "Feature flags", kind: "client", x: 9, y: 50, members: ["rule.matches(user)"] },
      { id: "or", label: "Or", kind: "object", x: 33, y: 50, members: ["left or right"] },
      { id: "and", label: "And", kind: "object", x: 60, y: 24, members: ["left and right"] },
      { id: "plan", label: "Is", kind: "object", x: 60, y: 82, members: ["plan = pro"] },
      { id: "country", label: "Is", kind: "object", x: 88, y: 12, members: ["country = FR"] },
      { id: "age", label: "AtLeast", kind: "object", x: 88, y: 50, members: ["age >= 18"] },
    ],
    [
      { id: "flags-or", from: "flags", to: "or", kind: "uses" },
      { id: "or-and", from: "or", to: "and", kind: "uses" },
      { id: "or-plan", from: "or", to: "plan", kind: "uses" },
      { id: "and-country", from: "and", to: "country", kind: "uses" },
      { id: "and-age", from: "and", to: "age", kind: "uses" },
    ],
  );

  frame.marks = { or: "accent", and: "accent", plan: "focus", country: "focus", age: "focus", flags: "dim" };
  rec.step(
    frame,
    `The rule "${SENTENCE}" is parsed once into a tree of objects. Each class is one rule of the grammar: Is and AtLeast are the simplest sentences, And and Or combine two smaller ones.`,
    [...LINES.parse, ...LINES.rule],
  );

  frame.marks = { flags: "focus", "flags-or": "focus", or: "focus" };
  frame.message = { edge: "flags-or", label: "matches(FR, 16, pro)" };
  rec.step(frame, "A user from France, aged 16, on the pro plan opens the app. The flag service asks the root of the tree one question: does this user match?", LINES.rule);

  frame.marks = { or: "focus", "or-and": "focus", and: "focus" };
  frame.message = { edge: "or-and", label: "matches(user)" };
  rec.step(frame, "Or does not know the details. It asks its left side, the And, the same question.", LINES.or);

  frame.marks = { or: "focus", and: "focus", "and-country": "change", country: "change" };
  frame.message = { edge: "and-country", label: "true", reverse: true };
  rec.step(frame, "And asks its left side, country = FR. That is a terminal: it reads the user's country and answers true.", [LINES.andCall, ...LINES.is]);

  frame.marks = { or: "focus", and: "focus", country: "settled", "and-country": "settled", "and-age": "change", age: "change" };
  frame.message = { edge: "and-age", label: "false", reverse: true };
  rec.step(frame, "Then its right side, age >= 18. The user is 16, so AtLeast answers false.", [LINES.andCall, ...LINES.atLeast]);

  frame.marks = { or: "focus", "or-and": "change", and: "change", country: "settled", age: "settled" };
  frame.message = { edge: "or-and", label: "false", reverse: true };
  rec.step(frame, "true and false is false, so the And tells the Or: no match on this side.", LINES.and);

  frame.marks = { or: "focus", and: "dim", country: "dim", age: "dim", "or-plan": "change", plan: "change" };
  frame.message = { edge: "or-plan", label: "true", reverse: true };
  rec.step(frame, "Or tries its right side, plan = pro. The user is on pro: true.", [LINES.orCall, ...LINES.is]);

  frame.marks = { flags: "change", "flags-or": "settled", or: "settled", plan: "settled", "or-plan": "settled", and: "dim", country: "dim", age: "dim" };
  frame.message = { edge: "flags-or", label: "true", reverse: true };
  rec.step(frame, "false or true is true, so the feature is on for this user. Each object answered only its own small question.", LINES.or);

  frame.marks = { or: "accent", and: "accent", plan: "settled", country: "settled", age: "settled", flags: "settled" };
  frame.message = undefined;
  rec.step(
    frame,
    "Changing who gets the feature is editing a sentence, with no release. Growing the language, say with \"not\", is one more class. For a big language, use a real parser and engine instead.",
    LINES.rule,
  );

  return rec.done();
}
