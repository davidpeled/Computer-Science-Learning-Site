import { createRecorder, type Timeline } from "@/visualization";
import { diagramFrame, type DiagramFrame } from "../../domain/diagram-frame";
import type { PatternProfile } from "../../domain/pattern";

export const profile: PatternProfile = {
  intent: "Let a base class decide when to create an object, and let each subclass decide which class to create.",
  problem:
    "A dealership takes an order, builds a car, and hands it over. If order() says `new Sedan()`, then selling a truck means copying order() or filling it with if/else on the car type. Every new kind of car edits the code that was already working.",
  solution:
    "Move the `new` into one overridable method, createCar(). The base class keeps the steps that are the same for every order and calls createCar() where the car is needed. Each subclass answers with the car it builds.",
  participants: [
    { name: "Product (Car)", role: "The interface every car has. The creator only ever uses this." },
    { name: "Concrete products (Sedan, Truck, SportsCar)", role: "The real classes that get built. Each one is a Car." },
    { name: "Creator (Dealership)", role: "Owns the steps that do not change (order()) and declares the factory method createCar(). It never names a concrete car." },
    { name: "Concrete creators (TruckDealership…)", role: "Each overrides createCar() to return one kind of car. This is the only place that says `new Truck()`." },
    { name: "Client", role: "Picks a dealership and calls order(). It never says `new` on a car either." },
  ],
  useWhen: [
    "A class knows when to create an object, but not which class it should be.",
    "You want a new kind of product to mean adding a subclass, not editing working code.",
    "Subclasses or plugins should be able to choose what gets built (parsers, exporters, UI widgets).",
  ],
  avoidWhen: [
    "There is only one kind of product, and no sign of a second. A plain constructor call is simpler.",
    "You would create a subclass for each product only to change one `new`. A parameter or a map from name to class may be enough.",
    "You need whole families of matching products. That is Abstract Factory.",
  ],
};

/**
 * Line numbers below refer to cars.ts, the file the lesson displays and runs.
 * Layout: a zigzag, so five boxes fit side by side even on a phone. We order a truck.
 */
const LINES = {
  carInterface: [1, 2, 3, 4],
  creator: [34, 35],
  order: 37,
  create: 38,
  override: [50, 51],
  truck: 15,
  describe: 39,
};

export function record(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "client", label: "Client", kind: "client", x: 10, y: 50 },
      { id: "dealership", label: "Dealership", kind: "interface", x: 30, y: 22, members: ["order()", "createCar()"] },
      { id: "truckDealership", label: "TruckDealership", kind: "class", x: 50, y: 78, members: ["createCar()"] },
      { id: "car", label: "Car", kind: "interface", x: 70, y: 22, members: ["name()", "drive()"] },
      { id: "truck", label: "Truck", kind: "class", x: 90, y: 78, members: ["name()", "drive()"] },
    ],
    [
      { id: "client-dealership", from: "client", to: "dealership", kind: "uses" },
      { id: "truckDealership-dealership", from: "truckDealership", to: "dealership", kind: "implements" },
      { id: "truckDealership-truck", from: "truckDealership", to: "truck", kind: "creates" },
      { id: "truck-car", from: "truck", to: "car", kind: "implements" },
      { id: "dealership-car", from: "dealership", to: "car", kind: "uses" },
    ],
  );

  rec.step(
    frame,
    "Dealership knows the steps of an order, but not which car to build. TruckDealership is one dealership that does. Truck and every other car share one Car interface.",
    [...LINES.creator, ...LINES.carInterface],
  );

  frame.marks = { client: "focus", "client-dealership": "focus", dealership: "focus" };
  frame.message = { edge: "client-dealership", label: "order()" };
  rec.step(frame, "The client has a TruckDealership, but it holds it as a Dealership. It calls order() and asks for no particular car.", LINES.order);

  frame.marks = { dealership: "focus", "dealership-car": "focus", car: "focus" };
  frame.message = undefined;
  rec.step(frame, "order() needs a car now. It does not know which one, and it does not try to: it only knows the result will be a Car.", LINES.create);

  frame.marks = { dealership: "focus", truckDealership: "focus", "truckDealership-dealership": "focus" };
  frame.message = { edge: "truckDealership-dealership", label: "createCar()", reverse: true };
  rec.step(frame, "So order() calls createCar(), the factory method. The arrow points at the subclass because the call lands there: this object is a TruckDealership.", LINES.create);

  frame.marks = { truckDealership: "change", truck: "change", "truckDealership-truck": "focus" };
  frame.message = { edge: "truckDealership-truck", label: "new Truck()" };
  rec.step(frame, "TruckDealership answers createCar() with `new Truck()`. This is the only line in the whole flow that names a concrete car.", LINES.override);

  frame.marks = { truck: "focus", car: "focus", "truck-car": "focus", truckDealership: "settled" };
  frame.message = undefined;
  rec.step(frame, "A Truck is a Car, so it fits the return type. The Dealership gets a Car back and cannot tell which kind.", LINES.truck);

  frame.marks = { dealership: "focus", car: "focus", "dealership-car": "focus", truck: "settled" };
  frame.message = { edge: "dealership-car", label: "name(), drive()" };
  rec.step(frame, "order() carries on with the steps it always does, through the Car interface only: name() and drive().", LINES.describe);

  frame.marks = { client: "focus", dealership: "settled", "client-dealership": "focus" };
  frame.message = { edge: "client-dealership", label: "Truck: Heavy and strong, hauls 1 ton", reverse: true };
  rec.step(frame, "The client gets its result. It never wrote `new Truck()` and does not know which dealership class it holds.", LINES.describe);

  frame.marks = {
    client: "settled",
    dealership: "settled",
    car: "settled",
    truck: "settled",
    truckDealership: "accent",
    "client-dealership": "settled",
  };
  frame.message = undefined;
  rec.step(
    frame,
    "A new kind of car, say an ElectricDealership, is one new subclass with one createCar(). Dealership.order() and the client do not change.",
    LINES.override,
  );

  return rec.done();
}
