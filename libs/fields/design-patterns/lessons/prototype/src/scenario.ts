import { createRecorder, diagramFrame, type DiagramFrame, type Timeline } from "@cs/visualization";
import { lineOf, type PatternProfile } from "@cs/design-patterns-shared";
import source from "./enemies.ts?raw";

export const profile: PatternProfile = {
  intent: "Make new objects by copying a ready-made example, instead of building each one from scratch or knowing its class.",
  problem:
    "A level designer tunes an orc captain in the editor: health, loot, behavior. The game must spawn dozens of them. Rebuilding each one means repeating every setting (and loading them again), and a spawner full of `new OrcCaptain(...)` must know every enemy class and every setting, so each new enemy type means editing it.",
  solution:
    "Give Enemy a clone() method that returns a full, independent copy. Configure one instance as the prototype and register it by name. The spawner copies whatever it finds under a name and only sets what differs, such as the position. New kinds of enemy are new registered instances, not new code.",
  participants: [
    { name: "Prototype (Enemy, with clone())", role: "Knows how to copy itself, including the parts that must not be shared." },
    { name: "Registry (Spawner)", role: "Keeps ready-made prototypes by name and hands out copies." },
    { name: "Clones", role: "Independent objects that start as exact copies and then change on their own." },
    { name: "Client (the level)", role: "Asks for an enemy by name, without knowing its class or settings." },
  ],
  useWhen: [
    "Objects are costly to set up (loaded from files, computed, configured by hand) and you need many similar ones.",
    "The kinds of object are data rather than code: presets, templates, editor-made configurations.",
    "Code must copy an object without knowing its concrete class.",
  ],
  avoidWhen: [
    "Objects are cheap to build with a constructor. Copying adds a way to share state by mistake.",
    "The object holds things that cannot be copied sensibly: open connections, file handles, references back to a parent.",
  ],
  related: ["factory-method", "abstract-factory", "memento"],
};

const LINES = {
  clone: [lineOf(source, "clone(): Enemy {"), lineOf(source, "return new Enemy(this.kind, this.health")],
  deep: lineOf(source, "// A deep copy"),
  register: [lineOf(source, "register(name: string, prototype: Enemy)"), lineOf(source, "this.prototypes.set(name, prototype)")],
  spawn: [lineOf(source, "spawn(name: string, x: number, y: number): Enemy"), lineOf(source, "const prototype = this.prototypes.get(name)")],
  copy: lineOf(source, "const enemy = prototype.clone()"),
  place: [lineOf(source, "enemy.position = { x, y }"), lineOf(source, "return enemy;")],
  fields: [lineOf(source, "public health: number"), lineOf(source, "public loot: string[]")],
};

export function record(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "level", label: "Level 3", kind: "client", x: 10, y: 50, members: ['spawn("captain", x, y)'] },
      { id: "spawner", label: "Spawner", kind: "class", x: 36, y: 50, members: ["prototypes by name"] },
      { id: "proto", label: "captain (prototype)", kind: "object", x: 66, y: 16, members: ["health 80", "loot: axe, key"] },
      { id: "copy1", label: "captain #1", kind: "object", x: 66, y: 82, members: ["at 10, 4", "loot: axe, key"] },
      { id: "copy2", label: "captain #2", kind: "object", x: 90, y: 50, members: ["at 30, 7", "loot: axe, key"] },
    ],
    [
      { id: "level-spawner", from: "level", to: "spawner", kind: "uses" },
      { id: "spawner-proto", from: "spawner", to: "proto", kind: "uses" },
      { id: "proto-copy1", from: "proto", to: "copy1", kind: "creates" },
      { id: "proto-copy2", from: "proto", to: "copy2", kind: "creates" },
    ],
  );
  const copy1 = frame.nodes.find((n) => n.id === "copy1")!;

  frame.hidden = ["copy1", "copy2", "spawner-proto"];
  frame.marks = { proto: "accent", spawner: "dim", level: "dim" };
  rec.step(frame, "A designer tuned an orc captain in the editor: 80 health, an axe and a key as loot. Setting it up took real work, so it is built once.", LINES.fields);

  frame.hidden = ["copy1", "copy2"];
  frame.marks = { spawner: "change", "spawner-proto": "change", proto: "accent" };
  rec.step(frame, "That one configured instance is registered with the Spawner under the name \"captain\". It is the prototype: the example every copy starts from.", LINES.register);

  frame.marks = { level: "focus", "level-spawner": "focus", spawner: "focus", proto: "settled", "spawner-proto": "settled" };
  frame.message = { edge: "level-spawner", label: 'spawn("captain", 10, 4)' };
  rec.step(frame, "The level needs a captain at (10, 4). It asks by name; it does not know the Enemy class or a single setting.", LINES.spawn);

  frame.hidden = ["copy2"];
  frame.marks = { spawner: "focus", "spawner-proto": "focus", proto: "focus", "proto-copy1": "change", copy1: "change" };
  frame.message = { edge: "spawner-proto", label: "clone()" };
  rec.step(frame, "The spawner asks the prototype to copy itself. clone() returns a new Enemy with the same health and its own copies of the position and the loot list.", [LINES.copy, ...LINES.clone, LINES.deep]);

  frame.marks = { level: "settled", "level-spawner": "settled", spawner: "settled", proto: "settled", copy1: "settled", "proto-copy1": "settled" };
  frame.message = { edge: "level-spawner", label: "captain #1", reverse: true };
  rec.step(frame, "Only the position differs, so the spawner sets it to (10, 4) and hands the copy back.", LINES.place);

  frame.hidden = [];
  frame.marks = { level: "focus", spawner: "focus", proto: "focus", copy1: "settled", "proto-copy2": "change", copy2: "change" };
  frame.message = { edge: "level-spawner", label: 'spawn("captain", 30, 7)' };
  rec.step(frame, "A second captain at (30, 7): another clone of the same prototype, set up in no time.", [LINES.copy, ...LINES.place]);

  copy1.members = ["at 10, 4", "loot: axe"];
  frame.marks = { copy1: "change", proto: "settled", copy2: "settled", level: "dim", spawner: "dim" };
  frame.message = undefined;
  rec.step(frame, "The player defeats captain #1 and takes its key. Its loot is now just the axe. The prototype and captain #2 still have their keys.", LINES.fields);

  frame.marks = { copy1: "settled", proto: "focus", copy2: "focus", level: "dim", spawner: "dim" };
  rec.step(frame, "That is why clone() copies the loot list instead of sharing it. With a shallow copy, all three would point at one list, and taking one key would take them all.", [LINES.deep, ...LINES.clone]);

  frame.marks = { proto: "accent", spawner: "accent", level: "settled", copy1: "settled", copy2: "settled" };
  rec.step(
    frame,
    "A new kind of enemy, say an orc archer, is one more configured instance registered under a name. No new class, and no change to the spawner or the level.",
    LINES.register,
  );

  return rec.done();
}
