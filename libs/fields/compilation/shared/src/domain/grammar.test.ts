import { describe, expect, it } from "vitest";
import { firstSets, followSets, ll1Parse, ll1Table, lr0Automaton, lrParse, parseGrammar, showAction, showItem, showProduction, showSet, slrConflicts, slrTable } from "./grammar";
import { LL_GRAMMAR, LR_GRAMMAR } from "./grammars";

describe("FIRST and FOLLOW", () => {
  it("match the textbook for the LL expression grammar", () => {
    const first = firstSets(LL_GRAMMAR);
    const follow = followSets(LL_GRAMMAR, first.sets);
    const show = (sets: Map<string, Set<string>>) => Object.fromEntries([...sets].map(([key, set]) => [key, showSet(LL_GRAMMAR, set)]));
    expect(show(first.sets)).toEqual({ E: "(, id", "E'": "+, ε", T: "(, id", "T'": "*, ε", F: "(, id" });
    expect(show(follow.sets)).toEqual({ E: "), $", "E'": "), $", T: "+, ), $", "T'": "+, ), $", F: "+, *, ), $" });
    expect(first.rounds.at(-1)).toEqual([]);
    expect(follow.rounds.at(-1)).toEqual([]);
  });
});

describe("LL(1)", () => {
  const first = firstSets(LL_GRAMMAR).sets;
  const table = ll1Table(LL_GRAMMAR, first, followSets(LL_GRAMMAR, first).sets);
  it("fills one production per cell", () => {
    for (const row of table.values()) for (const cell of row.values()) expect(cell).toHaveLength(1);
    expect(showProduction(LL_GRAMMAR.productions[table.get("E'")!.get(")")![0]!]!)).toBe("E' → ε");
  });
  it("parses id + id * id and rejects id + * id", () => {
    const ok = ll1Parse(LL_GRAMMAR, table, ["id", "+", "id", "*", "id"]);
    expect(ok.at(-1)!.kind).toBe("accept");
    expect(ok.filter((s) => s.kind === "expand")).toHaveLength(11);
    expect(ll1Parse(LL_GRAMMAR, table, ["id", "+", "*", "id"]).at(-1)!.kind).toBe("error");
  });
});

describe("SLR", () => {
  it("builds the book's 12 states in the book's order", () => {
    const automaton = lr0Automaton(LR_GRAMMAR);
    expect(automaton.states).toHaveLength(12);
    expect(automaton.states[0]!.map((item) => showItem(automaton.grammar, item))[0]).toBe("E' → · E");
    expect(Object.fromEntries(automaton.transitions[0]!)).toEqual({ E: 1, T: 2, F: 3, "(": 4, id: 5 });
    expect(Object.fromEntries(automaton.transitions[8]!)).toEqual({ ")": 11, "+": 6 });
  });
  it("fills the book's table, with no conflicts", () => {
    const table = slrTable(LR_GRAMMAR);
    expect(slrConflicts(table)).toEqual([]);
    const cell = (state: number, t: string) => table.action[state]!.get(t)!.map(showAction).join();
    expect(cell(0, "id")).toBe("s5");
    expect(cell(1, "$")).toBe("acc");
    expect(cell(2, "+")).toBe("r2");
    expect(cell(2, "*")).toBe("s7");
    expect(cell(5, "*")).toBe("r6");
    expect(cell(9, "*")).toBe("s7");
    expect(cell(11, ")")).toBe("r5");
    expect(table.goto[4]!.get("E")).toBe(8);
  });
  it("parses id * id + id in the book's 14 moves", () => {
    const steps = lrParse(slrTable(LR_GRAMMAR), ["id", "*", "id", "+", "id"]);
    expect(steps).toHaveLength(14);
    expect(steps.at(-1)!.kind).toBe("accept");
  });
  it("finds the conflict in a grammar that is not SLR", () => {
    const g = parseGrammar("S → L = R | R\nL → * R | id\nR → L");
    expect(slrConflicts(slrTable(g)).map((c) => c.actions.map(showAction).join(" / "))).toEqual(["s6 / r5"]);
  });
});

describe("basic blocks", async () => {
  const { basicBlocks, flowGraph, leaders, SUM_POSITIVE, useDef } = await import("./flow");
  it("cut the program at its leaders and join the blocks", () => {
    expect([...leaders(SUM_POSITIVE).keys()].sort((a, b) => a - b)).toEqual([1, 3, 4, 7, 8, 10]);
    expect(basicBlocks(SUM_POSITIVE).map((b) => `${b.id}:${b.from}-${b.to}`)).toEqual(["B1:1-2", "B2:3-3", "B3:4-6", "B4:7-7", "B5:8-9", "B6:10-10"]);
    expect(flowGraph(SUM_POSITIVE).edges.map((e) => `${e.from}>${e.to}`)).toEqual(["B1>B2", "B2>B6", "B2>B3", "B3>B5", "B3>B4", "B4>B5", "B5>B2"]);
    const b3 = basicBlocks(SUM_POSITIVE)[2]!;
    expect([...useDef(SUM_POSITIVE, b3).use]).toEqual(["i", "a"]);
    expect([...useDef(SUM_POSITIVE, b3).def]).toEqual(["t1", "x"]);
  });
});
