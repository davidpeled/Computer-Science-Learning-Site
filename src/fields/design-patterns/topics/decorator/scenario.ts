import { createRecorder, type Timeline } from "@/visualization";
import { diagramFrame, type DiagramFrame } from "../../domain/diagram-frame";
import type { PatternProfile } from "../../domain/pattern";

export const profile: PatternProfile = {
  intent: "Add behavior to an object by wrapping it in another object with the same interface, instead of changing its class.",
  problem:
    "An espresso needs milk, then sugar, then whip. An HttpClient needs logging, then retries, then an auth token. Putting every option in one class makes a tangle, and subclassing gives one class for every combination: MilkSugarEspresso, MilkWhipEspresso…",
  solution:
    "Write each extra behavior as a small class that has the same interface as the thing it wraps. It holds the wrapped object, does its own bit before or after, and passes the call along. Stack as many as you like.",
  participants: [
    { name: "Component (Drink, HttpClient)", role: "The interface everyone shares. Callers only ever see this." },
    { name: "Concrete component (Espresso, RealClient)", role: "The object at the center. It does the real work and knows nothing about the layers around it." },
    { name: "Decorators (Milk, Sugar, RetryClient…)", role: "Each is a Component that holds another Component, adds one behavior, and delegates the rest." },
    { name: "Client", role: "Decides which layers to stack and in what order, then uses the result like any Component." },
  ],
  useWhen: [
    "You want to add responsibilities to single objects at runtime, without touching their class.",
    "Extra behaviors can be mixed in many combinations, and subclassing would explode into one class per combination.",
    "Each behavior is a separate concern, such as logging, caching, retries, auth, compression.",
  ],
  avoidWhen: [
    "There is one fixed combination that will never change. Put it in the class.",
    "Code depends on the exact concrete type. A wrapper is not the same class as the thing it wraps.",
    "The interface is large. Every decorator has to forward every method.",
  ],
};

/**
 * Line numbers below refer to http-client.ts, the file the lesson displays and runs. An array lists every
 * line to highlight (it is not a from-to range), hence `span`.
 * Layout: a zigzag, so five boxes fit side by side even on a phone. Calls flow left to right.
 */
const span = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const LINES = {
  interface: span(1, 3),
  retryCall: 45,
  retryAgain: span(46, 48),
  logIn: 31,
  forward: 32,
  logOut: 33,
  auth: 20,
  fail: 10,
  ok: 11,
};

export function recordHttp(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "app", label: "App", kind: "client", x: 10, y: 50 },
      { id: "retry", label: "RetryClient", kind: "class", x: 30, y: 22, members: ["get(url)"] },
      { id: "logging", label: "LoggingClient", kind: "class", x: 50, y: 78, members: ["get(url)"] },
      { id: "auth", label: "AuthClient", kind: "class", x: 70, y: 22, members: ["get(url)"] },
      { id: "real", label: "RealClient", kind: "class", x: 90, y: 78, members: ["get(url)"] },
    ],
    [
      { id: "app-retry", from: "app", to: "retry", kind: "uses" },
      { id: "retry-logging", from: "retry", to: "logging", kind: "uses" },
      { id: "logging-auth", from: "logging", to: "auth", kind: "uses" },
      { id: "auth-real", from: "auth", to: "real", kind: "uses" },
    ],
  );

  rec.step(
    frame,
    "Every box here is an HttpClient: it has get(url). Three of them wrap another one. RealClient is at the center and does the actual request.",
    LINES.interface,
  );

  frame.marks = { app: "focus", "app-retry": "focus", retry: "focus" };
  frame.message = { edge: "app-retry", label: "get(/users)" };
  rec.step(frame, "The App makes one call. It holds what looks like a plain HttpClient and has no idea there are layers.", LINES.retryCall);

  frame.marks = { retry: "focus", "retry-logging": "focus", logging: "focus" };
  frame.message = { edge: "retry-logging", label: "get(/users)" };
  rec.step(frame, "RetryClient does nothing yet except pass the call to the client it wraps.", LINES.retryCall);

  frame.marks = { logging: "change", "logging-auth": "focus", auth: "focus" };
  frame.message = { edge: "logging-auth", label: "get(/users)" };
  rec.step(frame, "LoggingClient writes “GET /users” to the log, then passes the call along.", [LINES.logIn, LINES.forward]);

  frame.marks = { auth: "change", "auth-real": "focus", real: "focus" };
  frame.message = { edge: "auth-real", label: "get(/users?token=abc)" };
  rec.step(frame, "AuthClient changes the request: it adds the token to the url, then passes it on.", LINES.auth);

  frame.marks = { real: "focus", "auth-real": "settled" };
  frame.message = { edge: "auth-real", label: "503", reverse: true };
  rec.step(frame, "RealClient is the one that does the work. The server is having a bad moment and answers 503.", LINES.fail);

  frame.marks = { logging: "change", "logging-auth": "settled", auth: "settled", real: "settled" };
  frame.message = { edge: "logging-auth", label: "503", reverse: true };
  rec.step(frame, "The answer travels back out through the same layers, in reverse. LoggingClient writes “-> 503”.", LINES.logOut);

  frame.marks = { retry: "change", "retry-logging": "focus", logging: "settled", auth: "dim", real: "dim", "logging-auth": "dim", "auth-real": "dim" };
  frame.message = { edge: "retry-logging", label: "503", reverse: true };
  rec.step(frame, "RetryClient sees a 503. That is the moment it was waiting for, so it decides to try again.", LINES.retryAgain);

  frame.marks = { retry: "focus", logging: "focus", auth: "focus", real: "focus", "retry-logging": "focus", "logging-auth": "focus", "auth-real": "focus" };
  frame.message = { edge: "retry-logging", label: "get(/users)" };
  rec.step(frame, "The second call goes through every layer again, so it is logged and gets a token again. Retry only repeats what is inside it.", LINES.retryAgain);

  frame.marks = { real: "settled", auth: "settled", logging: "settled", "auth-real": "settled", "logging-auth": "settled" };
  frame.message = { edge: "auth-real", label: "200 OK", reverse: true };
  rec.step(frame, "This time RealClient answers 200 OK, and it travels back out through Auth and Logging.", LINES.ok);

  frame.marks = { app: "settled", retry: "settled", "app-retry": "settled", logging: "settled", auth: "settled", real: "settled" };
  frame.message = { edge: "app-retry", label: "200 OK", reverse: true };
  rec.step(frame, "The App gets 200 OK. It never saw the failure, the retry, the token or the log.", LINES.retryCall);

  frame.marks = { app: "settled", real: "settled", retry: "accent", logging: "accent", auth: "accent" };
  frame.message = undefined;
  rec.step(frame, "Adding a behavior is one more small class, and removing one is deleting a line where the stack is built. RealClient and App never change.", LINES.interface);

  return rec.done();
}
