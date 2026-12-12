import { describe, expect, it } from "vitest";
import { BLANK, arrowsOfTuring, runTuring, ruleLabel, tapeContents, finalConfig, turingTape, writtenCell, type TuringMachine } from "./turing";

/** Marks the 0 with an x, walks left off the start of the tape and writes a 1 there. */
const LEFT: TuringMachine = {
  states: ["s", "a", "r"],
  alphabet: ["0"],
  start: "s",
  accept: "a",
  reject: "r",
  delta: { s: { "0": { write: "x", move: "L", to: "s" }, [BLANK]: { write: "1", move: "R", to: "a" } } },
};

describe("Turing machine runs", () => {
  it("add a blank cell when the head moves off either end", () => {
    const run = runTuring(LEFT, ["0"]);
    expect(run.outcome).toBe("accept");
    expect(run.moves[0]!.after).toEqual({ state: "s", tape: [BLANK, "x"], head: 0 });
    expect(writtenCell(run.moves[0]!)).toBe(1);
    expect(writtenCell(run.moves[1]!)).toBe(0);
    expect(tapeContents(finalConfig(run))).toBe("1x");
  });

  it("mark no cell when a move writes back the symbol it read", () => {
    const run = runTuring({ ...LEFT, delta: { s: { "0": { write: "0", move: "R", to: "a" } } } }, ["0"]);
    expect(writtenCell(run.moves[0]!)).toBeUndefined();
  });

  it("reject on a symbol with no rule, and stop at the budget", () => {
    const run = runTuring({ ...LEFT, delta: {} }, ["0"]);
    expect(run.outcome).toBe("reject");
    expect(run.moves[0]!.rule).toBeUndefined();
    const forever = runTuring({ ...LEFT, delta: { s: { "0": { write: "0", move: "R", to: "s" }, [BLANK]: { write: BLANK, move: "R", to: "s" } } } }, ["0"], 7);
    expect(forever.outcome).toBe("running");
    expect(forever.moves).toHaveLength(7);
  });

  it("label arrows the way the lessons draw them", () => {
    expect(ruleLabel([{ read: "0", rule: { write: "x", move: "R", to: "q" } }])).toBe("0→x,R");
    expect(ruleLabel([{ read: "0", rule: { write: "0", move: "L", to: "q" } }, { read: "y", rule: { write: "y", move: "L", to: "q" } }])).toBe("0,y→L");
    expect(() => ruleLabel([{ read: "0", rule: { write: "0", move: "L", to: "q" } }, { read: "1", rule: { write: "1", move: "R", to: "q" } }])).toThrow();
    expect(arrowsOfTuring(LEFT, ["0", BLANK])).toEqual([
      { from: "s", to: "s", label: "0→x,L" },
      { from: "s", to: "a", label: `${BLANK}→1,R` },
    ]);
  });

  it("show the stretch of a long tape around the head", () => {
    const tape = Array.from({ length: 30 }, () => BLANK);
    const frame = turingTape({ state: "s", tape, head: 25 });
    expect(frame.cells).toHaveLength(16);
    expect(frame.head).toBeGreaterThanOrEqual(0);
    expect(frame.head).toBeLessThan(16);
  });
});
