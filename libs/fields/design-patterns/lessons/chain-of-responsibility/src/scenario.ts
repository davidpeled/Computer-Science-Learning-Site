import { createRecorder, lineRange, type DiagramFrame, type Timeline, diagramFrame } from "@cs/visualization";
import type { PatternProfile } from "@cs/design-patterns-shared";

export const profile: PatternProfile = {
  intent: "Pass a request along a line of small handlers, where each one either deals with it or hands it on, and the sender does not know which one ends up doing it.",
  problem:
    "A signup form is checked by one validate function: if the email has no @ … else if the password is short … else if the age is under 18. Every new rule means editing it again, rules cannot be reused on another form, and the order is buried in the nesting.",
  solution:
    "Give each rule its own small class with the same interface, and link them so each knows the next one. A link that finds a problem answers right away. A link that is happy hands the form to the next.",
  participants: [
    { name: "Validator", role: "The handler interface. It checks one form and holds a link to the next handler. Its validate() is the whole pattern in one line." },
    { name: "EmailValidator, PasswordValidator, AgeValidator", role: "Concrete handlers. Each knows one rule and nothing about the others." },
    { name: "The signup form", role: "The client. It builds the chain, in the order it wants, and sends the form to the first link only." },
  ],
  useWhen: [
    "Several handlers could deal with a request, and which one does it depends on the request.",
    "The set or the order of handlers changes: per form, per customer, per environment.",
    "You want each rule small, reusable and testable on its own, and the sender kept ignorant of them.",
  ],
  avoidWhen: [
    "You want every problem at once, not the first. Then all the rules must run, and a plain list you loop over is simpler.",
    "A request must always be handled exactly once and you know the handler up front. A lookup table or a switch says that more directly.",
  ],
  related: ["decorator", "strategy"],
};

/**
 * Line numbers below refer to validator.ts, the file the lesson displays and runs. An array lists
 * every line to highlight (it is not a from-to range), hence `lineRange`.
 */
const LINES = {
  handler: [8, 9, 17, 20],
  link: lineRange(11, 14),
  validate: 17,
  email: 25,
  password: 31,
  age: lineRange(35, 39),
};

export function record(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "form", label: "Signup form", kind: "client", x: 12, y: 50, members: ["submit()"] },
      { id: "email", label: "EmailValidator", kind: "class", x: 36, y: 24, members: ["check(form)"] },
      { id: "password", label: "PasswordValidator", kind: "class", x: 60, y: 76, members: ["check(form)"] },
      { id: "age", label: "AgeValidator", kind: "class", x: 86, y: 24, members: ["check(form)"] },
    ],
    [
      { id: "form-email", from: "form", to: "email", kind: "uses" },
      { id: "email-password", from: "email", to: "password", kind: "uses", label: "next" },
      { id: "password-age", from: "password", to: "age", kind: "uses", label: "next" },
    ],
  );

  frame.marks = { form: "focus" };
  rec.step(
    frame,
    "A signup form has three rules to pass. Each rule is a small validator, and they all share one idea: check, then hand on.",
    LINES.handler,
  );

  frame.marks = { form: "focus", "email-password": "change", "password-age": "change", "form-email": "focus" };
  rec.step(
    frame,
    "The form links them in the order it wants: email, then password, then age. Each one only knows the next one.",
    LINES.link,
  );

  frame.marks = { form: "focus", "form-email": "focus", email: "focus" };
  frame.message = { edge: "form-email", label: "validate(form)" };
  rec.step(frame, "The form sends its signup to the first link only. It has no idea how many rules there are behind it.", LINES.validate);

  frame.marks = { email: "settled", "form-email": "settled" };
  frame.message = undefined;
  rec.step(frame, "EmailValidator checks 'ana@mail.com'. It has an @, so there is no problem to report.", LINES.email);

  frame.marks = { email: "settled", "email-password": "focus", password: "focus" };
  frame.message = { edge: "email-password", label: "validate(form)" };
  rec.step(frame, "With no problem found, the ?? falls through and the email link hands the form to its next one.", LINES.validate);

  frame.marks = { email: "settled", "email-password": "settled", password: "change" };
  frame.message = undefined;
  rec.step(frame, "PasswordValidator checks 'abc'. That is 3 characters and the rule wants 8, so it finds a problem.", LINES.password);

  frame.marks = { email: "settled", password: "change", "password-age": "dim", age: "dim" };
  rec.step(frame, "A problem is an answer, so the ?? stops there. The chain ends and AgeValidator is never called.", LINES.validate);

  frame.marks = { form: "focus", password: "change", "email-password": "focus", "form-email": "focus", "password-age": "dim", age: "dim" };
  frame.message = { edge: "form-email", label: "Password needs 8 or more characters", reverse: true };
  rec.step(frame, "The message travels back to the form. It never learned which link answered, only what the answer was.", LINES.validate);

  frame.marks = { form: "settled", email: "settled", password: "settled", age: "accent", "password-age": "accent" };
  frame.message = undefined;
  rec.step(frame, "A new rule is one new class and one more setNext. The links before and after it stay as they are.", LINES.age);

  return rec.done();
}
