import { describe, expect, it } from "vitest";
import { judge } from "./game";
import { CounterStrategy, Player, RandomStrategy, StubbornStrategy, MOVES } from "./rps";
import source from "./rps.ts?raw";
import { profile, record } from "./scenario";

const lines = source.split("\n");
const text = (n: number) => lines[n - 1] ?? "";

describe("strategy lesson code", () => {
  it("StubbornStrategy always throws rock, RandomStrategy throws a legal move", () => {
    expect(new StubbornStrategy().choose()).toBe("rock");
    for (let i = 0; i < 20; i++) expect(MOVES).toContain(new RandomStrategy().choose());
  });

  it("CounterStrategy answers with the move that beats the rival's last move", () => {
    const counter = new CounterStrategy();
    expect(counter.choose(["rock"])).toBe("paper");
    expect(counter.choose(["rock", "paper"])).toBe("scissors");
    expect(counter.choose(["scissors"])).toBe("rock");
    expect(counter.choose([])).toBe("rock");
  });

  it("a Player delegates to its strategy and can swap it", () => {
    const player = new Player("You", new StubbornStrategy());
    expect(player.play(["scissors"])).toBe("rock");
    player.setStrategy(new CounterStrategy());
    expect(player.play(["rock"])).toBe("paper");
  });

  it("Counter never loses to Stubborn after the first round", () => {
    const you = new Player("You", new CounterStrategy());
    const rival = new Player("Rival", new StubbornStrategy());
    const history = { you: [] as ("rock" | "paper" | "scissors")[], rival: [] as ("rock" | "paper" | "scissors")[] };
    const outcomes = [];
    for (let i = 0; i < 10; i++) {
      const a = you.play(history.rival);
      const b = rival.play(history.you);
      history.you.push(a);
      history.rival.push(b);
      outcomes.push(judge(a, b));
    }
    expect(outcomes.slice(1).every((o) => o === "you")).toBe(true);
  });

  it("judge covers every pairing", () => {
    expect(judge("rock", "scissors")).toBe("you");
    expect(judge("scissors", "rock")).toBe("rival");
    expect(judge("paper", "paper")).toBe("draw");
    expect(judge("scissors", "paper")).toBe("you");
    expect(judge("paper", "rock")).toBe("you");
  });
});

describe("strategy scenario", () => {
  const timeline = record();

  it("is a readable length with plain captions", () => {
    expect(timeline.length).toBeGreaterThanOrEqual(6);
    expect(timeline.length).toBeLessThanOrEqual(12);
    for (const step of timeline) expect(step.caption.trim().length).toBeGreaterThan(10);
  });

  it("only points at lines that exist in rps.ts", () => {
    for (const step of timeline) {
      for (const n of [step.line ?? []].flat()) {
        expect(n).toBeGreaterThanOrEqual(1);
        expect(n).toBeLessThanOrEqual(lines.length);
        expect(text(n).trim().length, `line ${n} is blank`).toBeGreaterThan(0);
      }
    }
  });

  it("highlights the code each step is talking about", () => {
    const step = (start: string) => timeline.find((s) => s.caption.startsWith(start))!;
    const lineOf = (s: { line?: number | readonly number[] }) => [s.line ?? []].flat();
    expect(lineOf(step("The Player does not decide")).map(text).join("\n")).toContain("this.strategy.choose");
    expect(lineOf(step("Now the Game swaps")).map(text).join("\n")).toContain("this.strategy = strategy");
    expect(lineOf(step("CounterStrategy looks")).map(text).join("\n")).toContain("beatenBy");
    expect(lineOf(step("Right now that Strategy")).map(text).join("\n")).toContain("MOVES");
  });

  it("describes the pattern with every participant", () => {
    expect(profile.participants.length).toBeGreaterThanOrEqual(4);
    expect(profile.useWhen.length).toBeGreaterThan(0);
    expect(profile.avoidWhen.length).toBeGreaterThan(0);
  });
});
