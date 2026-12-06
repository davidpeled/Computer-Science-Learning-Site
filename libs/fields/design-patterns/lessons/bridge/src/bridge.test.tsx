import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { EmailChannel, OrderShipped, PasswordReset, SmsChannel } from "./notifications";
import source from "./notifications.ts?raw";
import Lesson from "./lesson";
import { profile, record } from "./scenario";

const lines = source.split("\n");
const text = (n: number) => lines[n - 1] ?? "";

describe("bridge lesson code", () => {
  it("covers every pair of message and channel with four classes", () => {
    expect(new PasswordReset(new SmsChannel()).notify("ana")).toBe("sms to ana: Your reset code is 4821");
    expect(new PasswordReset(new EmailChannel()).notify("ana")).toBe("email to ana: Your reset code is 4821");
    expect(new OrderShipped(new SmsChannel(), "TRK-9").notify("ana")).toBe("sms to ana: Your order is on its way: TRK-9");
    expect(new OrderShipped(new EmailChannel(), "TRK-9").notify("bo")).toBe("email to bo: Your order is on its way: TRK-9");
  });

  it("lets the SMS channel cut long texts without the message knowing", () => {
    expect(new SmsChannel().send("ana", "x".repeat(200))).toHaveLength("sms to ana: ".length + 160);
  });
});

describe("bridge scenario", () => {
  const timeline = record();

  it("is a readable length with plain captions", () => {
    expect(timeline.length).toBe(8);
    for (const step of timeline) expect(step.caption.trim().length).toBeGreaterThan(10);
  });

  it("only points at lines that exist in notifications.ts", () => {
    for (const step of timeline) for (const n of [step.line ?? []].flat()) expect(text(n).trim().length, `line ${n} is blank`).toBeGreaterThan(0);
  });

  it("describes the pattern with every participant", () => {
    expect(profile.participants.length).toBeGreaterThanOrEqual(3);
    expect(profile.useWhen.length).toBeGreaterThan(0);
    expect(profile.avoidWhen.length).toBeGreaterThan(0);
  });
});

describe("bridge lesson page", () => {
  it("renders its sections", () => {
    const html = renderToString(<Lesson />);
    expect(html).toContain("The idea");
    expect(html).toContain("Watch it work");
  });
});
