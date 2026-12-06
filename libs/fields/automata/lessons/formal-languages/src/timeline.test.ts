import { describe, expect, it } from "vitest";
import { arrowsOf, arrowsOfShape, checkAutomatonFrame, runDfa, sortArrows, symbols } from "@cs/automata-shared";
import { DFA, NO_MACHINE, SHAPE, inLanguage, recordDecide, recordListing, shortlex } from "./timeline";

describe("the example language", () => {
  it("lists Σ* shortest first", () => {
    expect(shortlex(2)).toEqual(["", "a", "b", "aa", "ab", "ba", "bb"]);
    expect(shortlex(4)).toHaveLength(1 + 2 + 4 + 8 + 16);
  });

  it("is decided by the DFA, which is drawn with exactly its arrows", () => {
    for (const s of shortlex(8)) expect(runDfa(DFA, symbols(s)).accepted, s).toBe(inLanguage(s));
    expect(arrowsOfShape(SHAPE)).toEqual(sortArrows(arrowsOf(DFA)));
  });
});

describe("steps", () => {
  const listing = recordListing();
  const decide = recordDecide("abab");

  it("list each short string with its verdict, then run the machine", () => {
    expect(listing).toHaveLength(8);
    expect(listing[0]!.frame.result).toEqual({ accepted: true, text: "In L" });
    expect(listing[1]!.frame.result).toEqual({ accepted: false, text: "Not in L" });
    expect(decide).toHaveLength(6);
    expect(decide.at(-1)!.frame.result?.accepted).toBe(true);
  });

  it("only mark what the pictures have", () => {
    for (const step of listing) checkAutomatonFrame(NO_MACHINE, step.frame);
    for (const step of decide) checkAutomatonFrame(SHAPE, step.frame);
  });
});
