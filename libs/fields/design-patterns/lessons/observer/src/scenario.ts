import { createRecorder, lineRange, type DiagramFrame, type Timeline, diagramFrame } from "@cs/visualization";
import type { PatternProfile } from "@cs/design-patterns-shared";

export const profile: PatternProfile = {
  intent: "Let one object (the subject) tell a list of others (the observers) whenever it changes, without the subject knowing what any of them do.",
  problem:
    "A price ticker must update a chart and raise an alert. If setPrice calls the chart and the alert by name, the ticker knows every screen that cares. Each new screen means editing the ticker, and it cannot be used without them.",
  solution:
    "Give the ticker a list of observers, all with the same one-method interface. Anyone can subscribe or unsubscribe. When the price changes, the ticker walks the list and calls update on each, and that is all it knows about them.",
  participants: [
    { name: "Observer", role: "The interface with one method, update(value). Anything that wants to hear about changes implements it." },
    { name: "Subject", role: "Holds the list of observers, with subscribe (and a way to unsubscribe), and calls notify to update all of them." },
    { name: "PriceTicker", role: "The concrete subject. When its price changes, it calls notify. It never names a chart or an alert." },
    { name: "PriceChart, PriceAlert", role: "Concrete observers. Each reacts to the new price in its own way." },
  ],
  useWhen: [
    "A change in one object must update others, and how many others (or which) is not fixed.",
    "You want the thing that changes to stay independent of the things that display or react to it.",
    "Observers come and go while the program runs.",
  ],
  avoidWhen: [
    "Only one fixed object needs to know. A plain call is clearer than a list of one.",
    "The order observers run in matters, or one observer's work depends on another's. A hidden list of listeners hides that.",
  ],
  related: ["pub-sub", "strategy"],
};

/** Line numbers below refer to observer.ts, the file the lesson displays and runs. */
const LINES = {
  observer: lineRange(1, 3),
  subscribe: lineRange(9, 12),
  setPrice: lineRange(22, 27),
  notify: lineRange(14, 16),
  chart: lineRange(29, 34),
  alert: lineRange(36, 41),
  unsubscribe: 11,
};

export function record(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "screen", label: "Trading screen", kind: "client", x: 12, y: 50, members: ["setPrice(130)"] },
      { id: "ticker", label: "PriceTicker", kind: "class", x: 46, y: 50, members: ["subscribe(o)", "notify(price)"] },
      { id: "chart", label: "PriceChart", kind: "class", x: 85, y: 24, members: ["update(price)"] },
      { id: "alert", label: "PriceAlert", kind: "class", x: 85, y: 76, members: ["update(price)"] },
    ],
    [
      { id: "screen-ticker", from: "screen", to: "ticker", kind: "uses" },
      { id: "ticker-chart", from: "ticker", to: "chart", kind: "uses", label: "observer" },
      { id: "ticker-alert", from: "ticker", to: "alert", kind: "uses", label: "observer" },
    ],
  );

  frame.marks = { chart: "focus", alert: "focus" };
  rec.step(
    frame,
    "A chart and an alert both care about the price. They share one tiny interface: update(price). That is all the ticker will ever need to know about them.",
    LINES.observer,
  );

  frame.marks = { "ticker-chart": "change", "ticker-alert": "change", ticker: "focus" };
  rec.step(frame, "Each observer subscribes. The ticker adds it to its list and now holds a reference, typed only as an Observer.", LINES.subscribe);

  frame.marks = { screen: "focus", "screen-ticker": "focus", ticker: "focus" };
  frame.message = { edge: "screen-ticker", label: "setPrice(130)" };
  rec.step(frame, "Something changes the price to 130. The ticker stores it, because the new price differs from 100.", LINES.setPrice);

  frame.marks = { ticker: "change", "ticker-chart": "focus", "ticker-alert": "focus" };
  frame.message = undefined;
  rec.step(frame, "Now the ticker calls notify. It loops over its list and has no idea what is on it.", LINES.notify);

  frame.marks = { ticker: "settled", "ticker-chart": "focus", chart: "change", "ticker-alert": "dim" };
  frame.message = { edge: "ticker-chart", label: "update(130)" };
  rec.step(frame, "The chart gets update(130) and adds a point to its line.", LINES.chart);

  frame.marks = { ticker: "settled", "ticker-chart": "settled", chart: "settled", "ticker-alert": "focus", alert: "change" };
  frame.message = { edge: "ticker-alert", label: "update(130)" };
  rec.step(frame, "The alert gets the same call. 130 is above 120, so it shows a warning. Same message, a different reaction.", LINES.alert);

  frame.marks = { ticker: "focus", chart: "dim", "ticker-chart": "dim", alert: "settled", "ticker-alert": "settled" };
  frame.message = undefined;
  rec.step(frame, "The chart is closed and unsubscribes. The ticker drops it from the list, with no change to its own code.", LINES.unsubscribe);

  frame.marks = { screen: "focus", "screen-ticker": "focus", ticker: "change", alert: "change", "ticker-alert": "focus", chart: "dim", "ticker-chart": "dim" };
  frame.message = { edge: "ticker-alert", label: "update(90)" };
  rec.step(frame, "The next price is 90. Only the alert hears it. The chart is gone, so it is not called, and nothing fails.", LINES.notify);

  frame.marks = { screen: "settled", ticker: "settled", chart: "settled", alert: "settled", "ticker-chart": "settled", "ticker-alert": "settled" };
  frame.message = undefined;
  rec.step(
    frame,
    "A new observer, say a logger, is one new class and one subscribe call. The ticker's code does not change.",
    LINES.subscribe,
  );

  return rec.done();
}
