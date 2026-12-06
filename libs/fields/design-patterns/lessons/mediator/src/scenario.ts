import { createRecorder, diagramFrame, type DiagramFrame, type Timeline } from "@cs/visualization";
import { lineOf, type PatternProfile } from "@cs/design-patterns-shared";
import source from "./checkout-form.ts?raw";

export const profile: PatternProfile = {
  intent: "Let a group of objects talk through one coordinator instead of to each other, so the rules of how they interact live in one place.",
  problem:
    "A checkout form has a \"shipping same as billing\" checkbox, a shipping address field and a submit button. Ticking the box must hide the field; the button must enable only when there is somewhere to ship. If the checkbox talks to the field and the button directly, and the field talks to the button, every widget knows every other one, and none of them can be reused on another form.",
  solution:
    "Add CheckoutForm as the mediator. Each widget only tells it \"I changed\". The dialog holds the rules: hide the field when the box is ticked, enable submit when there is an address. Widgets stay plain and reusable; the form's behavior is one method.",
  participants: [
    { name: "Mediator (Mediator interface)", role: "The one method colleagues use to report a change: changed(sender)." },
    { name: "Concrete mediator (CheckoutForm)", role: "Knows every colleague and holds the rules for how a change in one affects the others." },
    { name: "Colleagues (Checkbox, TextField, Button)", role: "Know only the mediator. They report their own changes and do what the mediator tells them." },
  ],
  useWhen: [
    "Several objects depend on each other in a web of rules, and changing one rule means touching many classes.",
    "You want components (widgets, services, aircraft in a tower's airspace) to be reusable in other groups with other rules.",
  ],
  avoidWhen: [
    "Only two objects talk. A direct call is clearer.",
    "The mediator starts to hold everyone's logic, not just the coordination. Then it is a god object.",
  ],
  related: ["observer", "facade", "command"],
};

const LINES = {
  mediator: [lineOf(source, "export interface Mediator"), lineOf(source, "changed(sender: Widget): void;")],
  widget: [lineOf(source, "export class Widget"), lineOf(source, "constructor(protected readonly dialog: Mediator)")],
  notify: [lineOf(source, "protected notify()"), lineOf(source, "this.dialog.changed(this)")],
  toggle: [lineOf(source, "toggle() {"), lineOf(source, "this.checked = !this.checked")],
  type: [lineOf(source, "type(text: string)"), lineOf(source, "this.value = text")],
  dialog: [lineOf(source, "export class CheckoutForm implements Mediator"), lineOf(source, "readonly sameAsBilling = new Checkbox(this)")],
  changed: lineOf(source, "changed(sender: Widget) {"),
  hide: lineOf(source, "if (sender === this.sameAsBilling) this.shipping.visible"),
  enable: lineOf(source, "this.submit.enabled = this.sameAsBilling.checked"),
};

export function record(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "user", label: "User", kind: "client", x: 10, y: 50 },
      { id: "box", label: "Checkbox", kind: "object", x: 36, y: 14, members: ["same as billing: off"] },
      { id: "field", label: "TextField", kind: "object", x: 36, y: 86, members: ["shipping: \"\"", "visible"] },
      { id: "dialog", label: "CheckoutForm", kind: "class", x: 64, y: 50, members: ["changed(sender)"] },
      { id: "submit", label: "Submit button", kind: "object", x: 90, y: 50, members: ["disabled"] },
    ],
    [
      { id: "user-box", from: "user", to: "box", kind: "uses" },
      { id: "user-field", from: "user", to: "field", kind: "uses" },
      { id: "box-dialog", from: "box", to: "dialog", kind: "notifies" },
      { id: "field-dialog", from: "field", to: "dialog", kind: "notifies" },
      { id: "dialog-submit", from: "dialog", to: "submit", kind: "uses" },
    ],
  );
  const node = (id: string) => frame.nodes.find((n) => n.id === id)!;
  const box = node("box");
  const field = node("field");
  const submit = node("submit");

  frame.marks = { box: "focus", field: "focus", submit: "focus", dialog: "dim" };
  rec.step(frame, "A checkout form: a \"same as billing\" checkbox, a shipping address field and a Submit button. Their rules depend on each other: ticking the box hides the field, and Submit needs an address.", LINES.widget);

  frame.marks = { dialog: "accent", "box-dialog": "accent", "field-dialog": "accent", "dialog-submit": "accent" };
  rec.step(frame, "Instead of wiring the widgets to each other, each one knows only CheckoutForm, the mediator. The dialog knows them all and holds the rules.", [...LINES.mediator, ...LINES.dialog]);

  box.members = ["same as billing: on"];
  frame.marks = { user: "focus", "user-box": "focus", box: "change" };
  frame.message = { edge: "user-box", label: "toggle()" };
  rec.step(frame, "The user ticks the box. The checkbox flips its own state, and that is all it knows how to do.", LINES.toggle);

  frame.marks = { box: "focus", "box-dialog": "focus", dialog: "focus" };
  frame.message = { edge: "box-dialog", label: "changed(checkbox)" };
  rec.step(frame, "It tells the mediator \"I changed\". It does not know the field or the button exist.", [...LINES.notify, LINES.changed]);

  field.members = ['shipping: ""', "hidden"];
  frame.marks = { dialog: "focus", field: "change", box: "settled" };
  frame.message = undefined;
  rec.step(frame, "The dialog applies its first rule: the box is ticked, so the shipping field is hidden.", LINES.hide);

  submit.members = ["enabled"];
  frame.marks = { dialog: "focus", "dialog-submit": "change", submit: "change", box: "settled", field: "settled" };
  rec.step(frame, "And its second: there is somewhere to ship (the billing address), so Submit is enabled.", LINES.enable);

  box.members = ["same as billing: off"];
  field.members = ['shipping: ""', "visible"];
  submit.members = ["disabled"];
  frame.marks = { user: "focus", "user-box": "focus", box: "change", "box-dialog": "focus", dialog: "focus", field: "change", submit: "change" };
  frame.message = { edge: "box-dialog", label: "changed(checkbox)" };
  rec.step(frame, "The user unticks it. Same report, same method: the field shows again, and Submit is disabled because the field is empty.", [...LINES.toggle, LINES.hide, LINES.enable]);

  field.members = ['shipping: "9 Elm Rd"', "visible"];
  frame.marks = { user: "focus", "user-field": "focus", field: "change", "field-dialog": "focus", dialog: "focus", box: "settled" };
  frame.message = { edge: "field-dialog", label: "changed(field)" };
  rec.step(frame, "The user types an address. The field stores it and reports to the mediator, exactly as the checkbox did.", [...LINES.type, ...LINES.notify]);

  submit.members = ["enabled"];
  frame.marks = { dialog: "focus", "dialog-submit": "change", submit: "change", field: "settled", box: "settled" };
  frame.message = undefined;
  rec.step(frame, "The sender was not the checkbox, so the field stays as it is; there is now an address, so Submit is enabled.", [LINES.hide, LINES.enable]);

  frame.marks = { dialog: "accent", box: "settled", field: "settled", submit: "settled", user: "settled" };
  rec.step(
    frame,
    "Every rule of the form is in one method. The widgets are plain and reusable on any other form. A new rule, such as a gift-wrap option, is an edit to the dialog, not to every widget.",
    LINES.changed,
  );

  return rec.done();
}
