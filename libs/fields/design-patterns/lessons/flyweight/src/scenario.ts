import { createRecorder, diagramFrame, type DiagramFrame, type Timeline } from "@cs/visualization";
import { lineOf, type PatternProfile } from "@cs/design-patterns-shared";
import source from "./markers.ts?raw";

export const profile: PatternProfile = {
  intent: "Share the common, unchanging part of many similar objects, so thousands of them cost little more memory than a few.",
  problem:
    "A city map shows 10,000 cafés and parks. If each marker object carries its own 40 KB icon, the map holds 400 MB of identical pictures and stutters on a phone. Yet almost all of that data is the same for every café.",
  solution:
    "Split each marker in two. The part every café has in common, the icon, becomes a MarkerStyle that is created once per kind and shared. The part that is unique, the position, stays in a small Marker that points at its style. A StyleFactory makes sure each kind's style is built only once.",
  participants: [
    { name: "Flyweight (MarkerStyle)", role: "The shared, intrinsic state: the same for every object of a kind, and never changed after it is made." },
    { name: "Flyweight factory (StyleFactory)", role: "Hands out an existing flyweight for a key, and creates one only the first time that key is asked for." },
    { name: "Context (Marker)", role: "The many small objects. Each keeps its own extrinsic state (here, x and y) and a reference to a flyweight." },
    { name: "Client (the map)", role: "Asks the factory for styles and creates markers, never building a style itself." },
  ],
  useWhen: [
    "You need a very large number of objects and memory is the bottleneck.",
    "Most of each object's state is the same across many of them, and that shared part can be made read-only.",
  ],
  avoidWhen: [
    "There are only a few hundred objects. The saving is not worth the split.",
    "The shared part needs to change per object. Then it is not intrinsic, and sharing it causes bugs.",
  ],
  related: ["singleton", "prototype", "composite"],
};

const LINES = {
  style: [lineOf(source, "export class MarkerStyle"), lineOf(source, "readonly icon: string")],
  get: [lineOf(source, "get(kind: string): MarkerStyle"), lineOf(source, "let style = this.styles.get(kind)")],
  create: [lineOf(source, "if (!style) {"), lineOf(source, "style = new MarkerStyle(kind"), lineOf(source, "this.styles.set(kind, style)")],
  reuse: lineOf(source, "return style;"),
  marker: [lineOf(source, "export class Marker"), lineOf(source, "readonly x: number"), lineOf(source, "readonly style: MarkerStyle")],
  draw: [lineOf(source, "return this.style.draw(this.x, this.y)"), lineOf(source, "return `${this.icon} at ${x},${y}`")],
};

export function record(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "map", label: "City map", kind: "client", x: 8, y: 50, members: ["10,000 places"] },
      { id: "factory", label: "StyleFactory", kind: "class", x: 32, y: 50, members: ["styles: (none)"] },
      { id: "cafe", label: "café style", kind: "object", x: 60, y: 20, members: ["icons/cafe.png, 40 KB"] },
      { id: "park", label: "park style", kind: "object", x: 60, y: 82, members: ["icons/park.png, 40 KB"] },
      { id: "m1", label: "Marker #1", kind: "object", x: 89, y: 12, members: ["x 12, y 40"] },
      { id: "m2", label: "Marker #2", kind: "object", x: 89, y: 42, members: ["x 80, y 15"] },
      { id: "m3", label: "Marker #3", kind: "object", x: 89, y: 82, members: ["x 33, y 71"] },
    ],
    [
      { id: "map-factory", from: "map", to: "factory", kind: "uses" },
      { id: "factory-cafe", from: "factory", to: "cafe", kind: "creates" },
      { id: "factory-park", from: "factory", to: "park", kind: "creates" },
      { id: "m1-cafe", from: "m1", to: "cafe", kind: "uses" },
      { id: "m2-cafe", from: "m2", to: "cafe", kind: "uses" },
      { id: "m3-park", from: "m3", to: "park", kind: "uses" },
    ],
  );
  const factory = frame.nodes.find((n) => n.id === "factory")!;

  frame.hidden = ["cafe", "park", "m1", "m2", "m3"];
  frame.marks = { map: "focus" };
  rec.step(frame, "The map must show 10,000 cafés and parks. If every marker carried its own 40 KB icon, that would be 400 MB of the same few pictures.", LINES.marker);

  frame.marks = { map: "settled", factory: "accent" };
  rec.step(frame, "So each marker is split: the icon, the same for every café, goes into a shared MarkerStyle; only the position stays in the marker. A StyleFactory hands out the styles.", [...LINES.style, ...LINES.marker]);

  factory.members = ["styles: café"];
  frame.hidden = ["park", "m1", "m2", "m3"];
  frame.marks = { map: "focus", "map-factory": "focus", factory: "focus", "factory-cafe": "change", cafe: "change" };
  frame.message = { edge: "map-factory", label: 'get("cafe")' };
  rec.step(frame, "The first café: the factory has no café style yet, so it creates one and remembers it under \"cafe\". This is the only time a café icon is loaded.", [...LINES.get, ...LINES.create]);

  frame.hidden = ["park", "m2", "m3"];
  frame.marks = { cafe: "settled", factory: "settled", "factory-cafe": "settled", m1: "change", "m1-cafe": "change" };
  frame.message = undefined;
  rec.step(frame, "Marker #1 stores only its position, (12, 40), and a reference to the shared style.", LINES.marker);

  frame.hidden = ["park", "m3"];
  frame.marks = { map: "focus", "map-factory": "focus", factory: "focus", cafe: "change", m1: "settled", "m1-cafe": "settled", m2: "change", "m2-cafe": "change" };
  frame.message = { edge: "map-factory", label: 'get("cafe")' };
  rec.step(frame, "The second café asks for the same style. The factory finds it and returns it: nothing new is created. Marker #2 points at the very same object.", [...LINES.get, LINES.reuse]);

  factory.members = ["styles: café, park"];
  frame.hidden = [];
  frame.marks = { map: "focus", "map-factory": "focus", factory: "focus", "factory-park": "change", park: "change", m3: "change", "m3-park": "change", cafe: "settled", m1: "settled", m2: "settled", "m1-cafe": "settled", "m2-cafe": "settled" };
  frame.message = { edge: "map-factory", label: 'get("park")' };
  rec.step(frame, "A park is a new kind, so the factory creates a park style once, and marker #3 points at it.", [...LINES.get, ...LINES.create]);

  frame.marks = { m2: "focus", "m2-cafe": "focus", cafe: "change", m1: "settled", m3: "settled", park: "settled", factory: "settled" };
  frame.message = { edge: "m2-cafe", label: "draw(80, 15)" };
  rec.step(frame, "To draw, a marker passes its own position to the shared style: \"icons/cafe.png at 80,15\". The style holds what is common, the marker what is unique.", LINES.draw);

  frame.marks = { cafe: "accent", park: "accent", m1: "settled", m2: "settled", m3: "settled", factory: "settled", map: "settled" };
  frame.message = undefined;
  rec.step(
    frame,
    "10,000 markers now share two styles: 80 KB of icons plus 10,000 small positions. The catch: a style is shared, so it must never change. Recoloring one café's style would recolor every café.",
    LINES.style,
  );

  return rec.done();
}
