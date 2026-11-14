import { describe, expect, it } from "vitest";
import { judge, playRounds, tally } from "./game";
import { CounterStrategy, MOVES, Player, StubbornStrategy, type Move, type Strategy } from "./rps";

/** A strategy that records the history it was shown, and always throws rock. */
function spy() {
  const seen: Move[][] = [];
  const strategy: Strategy = {
    choose(history) {
      seen.push([...history]);
      return "rock";
    },
  };
  return { strategy, seen };
}

describe("playRounds", () => {
  it("adds the requested number of rounds to the history without changing it", () => {
    const you = new Player("You", new StubbornStrategy());
    const rival = new Player("Rival", new StubbornStrategy());
    const first = playRounds(you, rival, [], 2);
    const history = Object.freeze([...first]);
    const more = playRounds(you, rival, history, 3);
    expect(first).toHaveLength(2);
    expect(more).toHaveLength(5);
    expect(history).toHaveLength(2);
  });

  it("shows each side the other side's moves, never its own", () => {
    const mine = spy();
    const theirs = new Player("Rival", new CounterStrategy());
    playRounds(new Player("You", mine.strategy), theirs, [], 3);
    // We are shown only the rival's moves. Its Counter strategy throws rock first (no history yet),
    // then paper, which beats the rock we keep throwing.
    expect(mine.seen).toEqual([[], ["rock"], ["rock", "paper"]]);
  });

  it("reflects a strategy swapped between calls", () => {
    const you = new Player("You", new StubbornStrategy());
    const rival = new Player("Rival", new StubbornStrategy());
    const before = playRounds(you, rival, [], 2);
    expect(tally(before)).toEqual({ you: 0, rival: 0, draw: 2 });
    you.setStrategy(new CounterStrategy());
    const after = playRounds(you, rival, before, 10);
    expect(tally(after).you).toBe(10);
  });

  it("records the outcome of every round", () => {
    const rounds = playRounds(new Player("You", new CounterStrategy()), new Player("Rival", new StubbornStrategy()), [], 4);
    expect(rounds.map((r) => r.outcome)).toEqual(["draw", "you", "you", "you"]);
  });
});

describe("tally", () => {
  it("counts wins, draws and losses", () => {
    expect(
      tally([
        { you: "rock", rival: "scissors", outcome: "you" },
        { you: "rock", rival: "rock", outcome: "draw" },
        { you: "rock", rival: "paper", outcome: "rival" },
        { you: "paper", rival: "rock", outcome: "you" },
      ]),
    ).toEqual({ you: 2, draw: 1, rival: 1 });
  });
});

describe("the two rule tables agree", () => {
  it("CounterStrategy's answer always beats the move it counters", () => {
    for (const move of MOVES) expect(judge(new CounterStrategy().choose([move]), move)).toBe("you");
  });
});
