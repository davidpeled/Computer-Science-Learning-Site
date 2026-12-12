import { describe, expect, it } from "vitest";
import { checkAutomatonFrame, pumpParts } from "@cs/automata-shared";
import { isAnBn, isAnBnCn } from "./languages";
import { GAME_P, GAME_PARTS, GAME_S, NO_MACHINE, TREE_PARTS, TREE_S, recordGame, recordTree } from "./timeline";

describe("pumping a context-free language", () => {
  it("cuts aaabbb where the parse tree repeats S, and every pumped string stays in aⁿbⁿ", () => {
    expect(isAnBn(TREE_S)).toBe(true);
    for (let i = 0; i <= 4; i++) expect(isAnBn(pumpParts(TREE_S, TREE_PARTS, i).text), `i = ${i}`).toBe(true);
  });
});

describe("the aⁿbⁿcⁿ game", () => {
  it("wins against every split the opponent may choose", () => {
    expect(isAnBnCn(GAME_S)).toBe(true);
    let splits = 0;
    for (let start = 0; start < GAME_S.length; start++) {
      for (let v = 0; v <= GAME_P; v++) {
        for (let x = 0; v + x <= GAME_P; x++) {
          for (let y = 0; v + x + y <= GAME_P && start + v + x + y <= GAME_S.length; y++) {
            if (v + y === 0) continue;
            const parts = [
              { label: "u", length: start },
              { label: "v", length: v, pumped: true },
              { label: "x", length: x },
              { label: "y", length: y, pumped: true },
              { label: "z", length: GAME_S.length - start - v - x - y },
            ];
            splits++;
            expect(isAnBnCn(pumpParts(GAME_S, parts, 2).text), JSON.stringify(parts)).toBe(false);
          }
        }
      }
    }
    expect(splits).toBeGreaterThan(50);
    expect(pumpParts(GAME_S, GAME_PARTS, 0).text).toBe("aabbccc");
  });
});

describe("pumping steps", () => {
  const tree = recordTree();
  const game = recordGame();

  it("have the expected length and verdicts in words", () => {
    expect(tree).toHaveLength(6);
    expect(game).toHaveLength(6);
    expect(tree.at(-1)!.frame.result).toEqual({ accepted: true, text: "In L" });
    expect(game[3]!.frame.result).toEqual({ accepted: false, text: "Not in L" });
    expect(game[3]!.caption).toContain("4 a's, 4 b's and 3 c's");
  });

  it("only mark what the pictures have, and fit on the tape", () => {
    for (const step of [...tree, ...game]) checkAutomatonFrame(NO_MACHINE, step.frame);
  });
});
