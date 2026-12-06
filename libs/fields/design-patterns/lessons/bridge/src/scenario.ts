import { createRecorder, diagramFrame, type DiagramFrame, type Timeline } from "@cs/visualization";
import { lineOf, type PatternProfile } from "@cs/design-patterns-shared";
import source from "./notifications.ts?raw";

export const profile: PatternProfile = {
  intent: "Split a class that varies in two ways into two hierarchies, and connect them with a reference instead of inheritance, so each side can grow on its own.",
  problem:
    "The app sends a password reset and an order-shipped notice, each by email or by SMS. Subclassing every combination gives EmailPasswordReset, SmsPasswordReset, EmailOrderShipped and SmsOrderShipped. Add push notifications and a welcome message and it is nine classes, each repeating either the wording or the delivery code.",
  solution:
    "Separate the two things that vary. Notification (what to say) holds a Channel (how to deliver) and calls it. Messages and channels each get their own small hierarchy: two plus two classes cover all four combinations, and a new channel works with every message at once.",
  participants: [
    { name: "Abstraction (Notification)", role: "The side callers use. It holds a reference to an implementation: the bridge." },
    { name: "Refined abstractions (PasswordReset, OrderShipped)", role: "Variants of the abstraction. They decide what to say and use the channel to say it." },
    { name: "Implementor (Channel)", role: "The interface for the other side: how the work is done." },
    { name: "Concrete implementors (EmailChannel, SmsChannel)", role: "Each delivers in its own way, knowing nothing about which notification it carries." },
  ],
  useWhen: [
    "A class varies along two independent lines (shape and renderer, message and channel, report and export format) and subclasses for every pair are piling up.",
    "You want to pick or swap the implementation at run time, or share one implementation between many abstractions.",
  ],
  avoidWhen: [
    "Only one side really varies. Plain composition or a Strategy is enough.",
    "The two sides are tightly linked, so most pairs need special code anyway.",
  ],
  related: ["adapter", "strategy", "abstract-factory"],
};

const LINES = {
  channel: [lineOf(source, "export interface Channel"), lineOf(source, "send(to: string, text: string): string;")],
  channels: [lineOf(source, "export class EmailChannel implements Channel"), lineOf(source, "export class SmsChannel implements Channel")],
  bridge: [lineOf(source, "export abstract class Notification"), lineOf(source, "constructor(protected readonly channel: Channel)")],
  resetClass: lineOf(source, "export class PasswordReset extends Notification"),
  resetSend: lineOf(source, 'return this.channel.send(user, "Your reset code is 4821")'),
  shippedClass: lineOf(source, "export class OrderShipped extends Notification"),
  shippedSend: lineOf(source, "return this.channel.send(user, `Your order is on its way"),
  sms: lineOf(source, "return `sms to ${to}: ${text.slice(0, 160)}`"),
  email: lineOf(source, "return `email to ${to}: ${text}`"),
};

export function record(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "client", label: "Account service", kind: "client", x: 9, y: 50 },
      { id: "notification", label: "Notification", kind: "class", x: 36, y: 16, members: ["channel: Channel", "notify(user)"] },
      { id: "reset", label: "PasswordReset", kind: "class", x: 30, y: 60 },
      { id: "shipped", label: "OrderShipped", kind: "class", x: 42, y: 90 },
      { id: "channel", label: "Channel", kind: "interface", x: 78, y: 16, members: ["send(to, text)"] },
      { id: "email", label: "EmailChannel", kind: "class", x: 66, y: 66 },
      { id: "sms", label: "SmsChannel", kind: "class", x: 90, y: 66 },
    ],
    [
      { id: "notification-channel", from: "notification", to: "channel", kind: "uses", label: "bridge" },
      { id: "reset-notification", from: "reset", to: "notification", kind: "implements" },
      { id: "shipped-notification", from: "shipped", to: "notification", kind: "implements" },
      { id: "email-channel", from: "email", to: "channel", kind: "implements" },
      { id: "sms-channel", from: "sms", to: "channel", kind: "implements" },
      { id: "client-reset", from: "client", to: "reset", kind: "uses" },
      { id: "client-shipped", from: "client", to: "shipped", kind: "uses" },
    ],
  );

  frame.hidden = ["client-shipped"];
  frame.marks = { notification: "focus", reset: "focus", shipped: "focus", channel: "dim", email: "dim", sms: "dim", client: "dim" };
  rec.step(frame, "Two kinds of notification, each sent by email or SMS. One subclass per pair would be four classes, nine with push and a welcome message.", [...LINES.bridge, LINES.resetClass, LINES.shippedClass]);

  frame.marks = { channel: "focus", email: "focus", sms: "focus", "notification-channel": "accent", notification: "accent", client: "dim" };
  rec.step(frame, "So delivery gets its own hierarchy, Channel, and Notification holds one. That reference is the bridge between the two sides.", [...LINES.channel, ...LINES.channels, ...LINES.bridge]);

  frame.marks = { client: "focus", "client-reset": "focus", reset: "focus" };
  frame.message = { edge: "client-reset", label: 'notify("ana")' };
  rec.step(frame, "Ana forgot her password. The service builds a PasswordReset with an SmsChannel, since she prefers texts, and calls notify.", [LINES.resetClass, LINES.resetSend]);

  frame.marks = { reset: "focus", "reset-notification": "focus", notification: "focus", "notification-channel": "focus", channel: "focus" };
  frame.message = { edge: "notification-channel", label: "send(ana, code)" };
  rec.step(frame, "PasswordReset decides what to say, the reset code, and hands it across the bridge to whatever channel it holds.", [LINES.resetClass, LINES.resetSend]);

  frame.marks = { reset: "settled", notification: "settled", "notification-channel": "settled", channel: "settled", sms: "change", "sms-channel": "change" };
  frame.message = undefined;
  rec.step(frame, "The channel is an SmsChannel, so it sends a text: \"sms to ana: Your reset code is 4821\". It knows nothing about passwords.", LINES.sms);

  frame.marks = { client: "focus", reset: "focus", "notification-channel": "focus", email: "change", "email-channel": "change", sms: "dim" };
  rec.step(frame, "For a user who prefers email, the same PasswordReset class gets an EmailChannel. Same wording, different delivery, and not one new class.", [LINES.resetSend, LINES.email]);

  frame.hidden = ["client-reset"];
  frame.marks = { client: "focus", "client-shipped": "focus", shipped: "change", "shipped-notification": "focus", "notification-channel": "focus", sms: "change", reset: "dim", email: "dim" };
  frame.message = { edge: "client-shipped", label: 'notify("ana")' };
  rec.step(frame, "Her order ships: an OrderShipped with the same SmsChannel. A new message works with every channel already written.", [LINES.shippedClass, LINES.shippedSend, LINES.sms]);

  frame.hidden = [];
  frame.marks = { notification: "accent", channel: "accent", "notification-channel": "accent", reset: "settled", shipped: "settled", email: "settled", sms: "settled" };
  frame.message = undefined;
  rec.step(
    frame,
    "Two messages plus two channels, four classes, cover all four pairs. A PushChannel would be one more class and every notification could use it: the sides grow apart, not multiplied.",
    [...LINES.bridge, ...LINES.channel],
  );

  return rec.done();
}
