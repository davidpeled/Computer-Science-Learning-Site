import { createRecorder, diagramFrame, type DiagramFrame, type Timeline } from "@cs/visualization";
import { lineOf, type PatternProfile } from "@cs/design-patterns-shared";
import source from "./weather.ts?raw";

export const profile: PatternProfile = {
  intent: "Let code that expects one interface use a class with a different one, by wrapping that class in a translator.",
  problem:
    "The app asks for temperatureC(\"Paris\") and wants Celsius. The weather service you must use is third-party code with getTemp(\"PAR\"), answering in Fahrenheit. You cannot change it, and sprinkling code conversions and °F maths through the app ties every screen to that one service.",
  solution:
    "Write one small class that implements the interface the app expects and holds the service. Each call is translated on the way in (name to code) and the answer on the way out (°F to °C). The app talks to the adapter as if it were any WeatherSource.",
  participants: [
    { name: "Target (WeatherSource)", role: "The interface the app is written against." },
    { name: "Adaptee (OldWeatherApi)", role: "The existing class with the useful behavior and the wrong interface. It does not change." },
    { name: "Adapter (OldWeatherAdapter)", role: "Implements the target, holds the adaptee, and translates calls and answers between them." },
    { name: "Client (forecastLine)", role: "Uses only the target interface, so any adapter can be plugged in." },
  ],
  useWhen: [
    "You must use a library, legacy module or external API whose interface does not match your code, and you cannot or should not change it.",
    "You want to be able to swap one provider for another by writing a new adapter instead of touching every caller.",
    "Several similar services should look the same to your code.",
  ],
  avoidWhen: [
    "You own both sides. Change one of them so they match.",
    "The two interfaces differ in meaning, not just in shape. An adapter that has to invent missing behavior hides real problems.",
  ],
  related: ["facade", "decorator"],
};

const LINES = {
  target: [lineOf(source, "export interface WeatherSource"), lineOf(source, "temperatureC(city: string): number;")],
  adaptee: [lineOf(source, "export class OldWeatherApi"), lineOf(source, "getTemp(cityCode: string)")],
  adapter: [lineOf(source, "export class OldWeatherAdapter"), lineOf(source, "constructor(private api")],
  call: lineOf(source, "return `${city}: ${source.temperatureC(city)}°C`"),
  code: lineOf(source, "const code = this.codes[city]"),
  ask: lineOf(source, "const fahrenheit = this.api.getTemp(code)"),
  answer: lineOf(source, "return reading"),
  convert: lineOf(source, "return Math.round("),
  client: lineOf(source, "export function forecastLine"),
};

export function record(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "app", label: "forecastLine", kind: "client", x: 12, y: 72, members: ["source.temperatureC()"] },
      { id: "target", label: "WeatherSource", kind: "interface", x: 47, y: 22, members: ["temperatureC(city)"] },
      { id: "adapter", label: "OldWeatherAdapter", kind: "class", x: 47, y: 72, members: ["temperatureC(city)"] },
      { id: "api", label: "OldWeatherApi", kind: "class", x: 86, y: 72, members: ["getTemp(cityCode)"] },
    ],
    [
      { id: "app-adapter", from: "app", to: "adapter", kind: "uses", label: "as WeatherSource" },
      { id: "adapter-target", from: "adapter", to: "target", kind: "implements" },
      { id: "adapter-api", from: "adapter", to: "api", kind: "uses" },
    ],
  );

  frame.marks = { app: "focus", target: "focus", api: "dim" };
  frame.hidden = ["adapter"];
  rec.step(frame, "The app is written against WeatherSource: ask by city name, get Celsius back. That is all it knows.", [...LINES.target, LINES.client]);

  frame.marks = { api: "focus", app: "dim", target: "dim" };
  rec.step(
    frame,
    "The service we have to use is OldWeatherApi, third-party code. It wants a city code like \"PAR\" and answers in Fahrenheit. We cannot change it, and it does not fit.",
    LINES.adaptee,
  );

  frame.hidden = [];
  frame.marks = { adapter: "change", "adapter-target": "change", "adapter-api": "change" };
  rec.step(frame, "So we add OldWeatherAdapter. It implements WeatherSource, and it holds an OldWeatherApi inside.", LINES.adapter);

  frame.marks = { app: "focus", "app-adapter": "focus", adapter: "focus" };
  frame.message = { edge: "app-adapter", label: "temperatureC(\"Paris\")" };
  rec.step(frame, "The app asks for Paris, in its own words. It is talking to a WeatherSource and does not know an adapter is answering.", LINES.call);

  frame.marks = { adapter: "change" };
  frame.message = undefined;
  rec.step(frame, "The adapter translates the request: Paris becomes the code \"PAR\".", LINES.code);

  frame.marks = { adapter: "focus", "adapter-api": "focus", api: "focus" };
  frame.message = { edge: "adapter-api", label: "getTemp(\"PAR\")" };
  rec.step(frame, "Then it asks the old service the question the old service understands.", LINES.ask);

  frame.marks = { api: "settled", "adapter-api": "settled", adapter: "focus" };
  frame.message = { edge: "adapter-api", label: "68 (°F)", reverse: true };
  rec.step(frame, "OldWeatherApi answers 68, in Fahrenheit, exactly as it always has.", LINES.answer);

  frame.marks = { api: "settled", "adapter-api": "settled", adapter: "change" };
  frame.message = undefined;
  rec.step(frame, "The adapter translates the answer too: (68 − 32) × 5 ÷ 9 = 20 °C.", LINES.convert);

  frame.marks = { app: "settled", "app-adapter": "settled", adapter: "settled", api: "settled", "adapter-api": "settled" };
  frame.message = { edge: "app-adapter", label: "20", reverse: true };
  rec.step(frame, "The app gets 20 and prints \"Paris: 20°C\". It never saw a city code or a Fahrenheit number.", LINES.call);

  frame.marks = { app: "settled", target: "settled", adapter: "accent", api: "dim", "adapter-api": "dim" };
  frame.message = undefined;
  rec.step(
    frame,
    "All the mismatch lives in one small class. To switch to a new weather service, write a new adapter: the app and WeatherSource do not change.",
    LINES.target,
  );

  return rec.done();
}
