import { createRecorder, diagramFrame, type DiagramFrame, type Timeline } from "@cs/visualization";
import { lineOf, type PatternProfile } from "@cs/design-patterns-shared";
import source from "./config.ts?raw";

export const profile: PatternProfile = {
  intent: "Make sure a class has only one instance, and give everyone one way to reach it.",
  problem:
    "The app's settings must be the same everywhere. If the checkout and the analytics code each call new Config(), they each get their own copy: one changes the currency and the other never sees it, and the file is read twice.",
  solution:
    "Make the constructor private so nobody else can call new, and add a static get() that builds the instance the first time and hands back that same instance every time after.",
  participants: [
    { name: "Singleton (Config)", role: "Keeps its one instance in a private static field, hides its constructor, and offers get()." },
    { name: "The instance", role: "The one object everyone shares. It is created on the first get(), not before." },
    { name: "Clients (Checkout, Analytics)", role: "Call Config.get() instead of new, and all end up with the same object." },
  ],
  useWhen: [
    "There must truly be one of something per process, such as a connection pool, a logger, or a cache of a file read once.",
    "Creating it is expensive and you want to delay it until it is first needed.",
  ],
  avoidWhen: [
    "You just want easy access. A singleton is a global variable with a nicer name, and globals make code hard to test and reason about.",
    "Tests need a different instance. Pass the object in (dependency injection) instead, so a test can hand in a fake.",
    "In JavaScript and TypeScript, a module that exports one object already gives you one shared instance without the class ceremony.",
  ],
  related: ["factory-method"],
};

const LINES = {
  field: lineOf(source, "private static instance"),
  ctor: [lineOf(source, "private constructor()"), lineOf(source, "Config.built++")],
  get: [lineOf(source, "static get(): Config"), lineOf(source, "if (!Config.instance) Config.instance = new Config()")],
  give: lineOf(source, "return Config.instance"),
  set: lineOf(source, "this.values.set(key, value)"),
  read: lineOf(source, "return this.values.get(key)"),
  reset: lineOf(source, "static resetForTests()"),
};

export function record(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "checkout", label: "Checkout", kind: "client", x: 12, y: 22, members: ["Config.get()"] },
      { id: "analytics", label: "Analytics", kind: "client", x: 12, y: 78, members: ["Config.get()"] },
      { id: "config", label: "Config", kind: "class", x: 50, y: 50, members: ["static get()", "private constructor"] },
      { id: "instance", label: "the one Config", kind: "object", x: 86, y: 50, members: ['currency: "EUR"'] },
    ],
    [
      { id: "checkout-config", from: "checkout", to: "config", kind: "uses" },
      { id: "analytics-config", from: "analytics", to: "config", kind: "uses" },
      { id: "config-instance", from: "config", to: "instance", kind: "creates" },
    ],
  );
  const instance = frame.nodes.find((n) => n.id === "instance")!;

  frame.hidden = ["instance"];
  frame.marks = { config: "focus" };
  rec.step(frame, "Config's constructor is private, so nobody can write new Config(). The only way in is Config.get(). No instance exists yet.", [LINES.field, ...LINES.ctor]);

  frame.marks = { checkout: "focus", "checkout-config": "focus", config: "focus" };
  frame.message = { edge: "checkout-config", label: "get()" };
  rec.step(frame, "Checkout is the first to ask for the settings.", LINES.get);

  frame.hidden = [];
  frame.marks = { config: "change", "config-instance": "change", instance: "change" };
  frame.message = { edge: "config-instance", label: "new Config()" };
  rec.step(frame, "The static field is empty, so get() builds the instance now, once, and keeps it in that field.", [...LINES.get, ...LINES.ctor]);

  frame.marks = { checkout: "settled", "checkout-config": "settled", config: "settled", instance: "settled", "config-instance": "settled" };
  frame.message = { edge: "checkout-config", label: "the one Config", reverse: true };
  rec.step(frame, "Checkout gets the instance and reads the currency: EUR.", [LINES.give, LINES.read]);

  frame.marks = { analytics: "focus", "analytics-config": "focus", config: "focus", instance: "settled" };
  frame.message = { edge: "analytics-config", label: "get()" };
  rec.step(frame, "Later, Analytics asks too. This time the field is already set, so nothing new is built: it gets the very same object.", [...LINES.get, LINES.give]);

  instance.members = ['currency: "USD"'];
  frame.marks = { analytics: "change", instance: "change", "analytics-config": "focus" };
  frame.message = undefined;
  rec.step(frame, "Analytics changes the currency to USD for a report. It is changing the one shared object.", LINES.set);

  frame.marks = { checkout: "focus", "checkout-config": "focus", instance: "focus", analytics: "dim", "analytics-config": "dim" };
  frame.message = { edge: "checkout-config", label: "read(\"currency\")" };
  rec.step(frame, "Checkout reads the currency again and gets USD. One instance means one truth, and also that any code can change it under anyone else's feet.", LINES.read);

  frame.marks = { config: "accent", instance: "accent", checkout: "dim", analytics: "dim" };
  frame.message = undefined;
  rec.step(
    frame,
    "Exactly one Config was ever built. The cost shows in the tests: each one must reset the hidden instance, or it inherits whatever the last test left in it.",
    LINES.reset,
  );

  return rec.done();
}
