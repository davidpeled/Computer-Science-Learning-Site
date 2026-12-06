import { describe, expect, it } from "vitest";
import { arrowsOf, arrowsOfShape, checkAutomatonFrame, runDfa, sortArrows, symbols } from "@cs/automata-shared";
import { firstLoop, isAnBn, pump } from "./pumping";
import { DFA, GAME_P, GAME_S, LOOP_INPUT, NO_MACHINE, SHAPE, recordGame, recordLoop } from "./timeline";

describe("pumping a regular language", () => {
  it("draws the DFA with exactly its arrows, and it counts a's mod 3", () => {
    expect(arrowsOfShape(SHAPE)).toEqual(sortArrows(arrowsOf(DFA)));
    for (const s of ["", "b", "aaa", "abbaba", "aab"]) expect(runDfa(DFA, symbols(s)).accepted, s).toBe([...s].filter((c) => c === "a").length % 3 === 0);
  });

  it("finds a loop within the first p symbols, and every pumped string stays in the language", () => {
    const { split } = firstLoop(DFA, LOOP_INPUT)!;
    expect(split.x + split.y).toBeLessThanOrEqual(DFA.states.length);
    expect(split.y).toBeGreaterThan(0);
    for (let i = 0; i <= 5; i++) expect(runDfa(DFA, symbols(pump(LOOP_INPUT, split, i))).accepted, `i = ${i}`).toBe(true);
  });
});

describe("the aⁿbⁿ game", () => {
  it("wins against every split the opponent may choose", () => {
    expect(isAnBn(GAME_S)).toBe(true);
    for (let x = 0; x < GAME_P; x++) {
      for (let y = 1; x + y <= GAME_P; y++) {
        expect(isAnBn(pump(GAME_S, { x, y }, 2)), `x=${x} y=${y}`).toBe(false);
        expect(isAnBn(pump(GAME_S, { x, y }, 0)), `x=${x} y=${y}`).toBe(false);
      }
    }
  });
});

describe("pumping steps", () => {
  const loop = recordLoop();
  const game = recordGame();

  it("have the expected length and verdicts in words", () => {
    expect(loop).toHaveLength(7);
    expect(game).toHaveLength(6);
    expect(game[3]!.frame.result).toEqual({ accepted: false, text: "Not in L" });
  });

  it("only mark what the pictures have, and fit on the tape", () => {
    for (const step of loop) checkAutomatonFrame(SHAPE, step.frame);
    for (const step of game) checkAutomatonFrame(NO_MACHINE, step.frame);
  });
});
