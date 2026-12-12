import { describe, expect, it } from "vitest";
import {
  BLANK,
  arrowsOfShape,
  arrowsOfTuring,
  checkAutomatonFrame,
  finalConfig,
  runTuring,
  sortArrows,
  symbols,
  tapeContents,
} from "@cs/automata-shared";
import { SOURCE } from "./source";
import { SIMULATOR_MACHINES, SYMBOL_ORDER, ZERO_ONE, ZERO_ONE_SHAPE, INCREMENT, FIND_ONE } from "./machines";
import { SIMULATOR_BUDGET, recordSimulation, recordZeroOne } from "./timeline";

const lines = SOURCE.split("\n");

/** Every string over 0 and 1 up to `max` symbols long. */
function strings(max: number): string[] {
  const all = [""];
  for (let length = 1; length <= max; length++) {
    for (let n = 0; n < 2 ** length; n++) all.push(n.toString(2).padStart(length, "0"));
  }
  return all;
}

describe("the 0ⁿ1ⁿ machine", () => {
  it("decides 0ⁿ1ⁿ: it stops on every input, with the right answer", () => {
    for (const input of strings(9)) {
      const n = input.length / 2;
      const inLanguage = Number.isInteger(n) && input === "0".repeat(n) + "1".repeat(n);
      expect(runTuring(ZERO_ONE, symbols(input)).outcome, input).toBe(inLanguage ? "accept" : "reject");
    }
  });

  it("is the machine shown in the code", () => {
    const key = (s: string) => (/^[a-z]$/.test(s) ? s : `"${s}"`);
    for (const [state, row] of Object.entries(ZERO_ONE.delta)) {
      const rules = Object.entries(row).map(([read, r]) => `${key(read)}: ["${r.write}", "${r.move}", "${r.to}"]`);
      expect(SOURCE).toContain(`    ${state}: { ${rules.join(", ")} },`);
    }
    expect(SOURCE).toContain(`start: "${ZERO_ONE.start}"`);
    expect(SOURCE).toContain(`accept: "${ZERO_ONE.accept}"`);
    expect(SOURCE).toContain(`reject: "${ZERO_ONE.reject}"`);
    expect(SOURCE).toContain(`const BLANK = "${BLANK}";`);
  });
});

describe("the other simulator machines", () => {
  it("Binary + 1 adds one and always stops", () => {
    for (const input of strings(8).slice(1)) {
      const run = runTuring(INCREMENT, symbols(input));
      expect(run.outcome, input).toBe("accept");
      expect(Number.parseInt(tapeContents(finalConfig(run)), 2), input).toBe(Number.parseInt(input, 2) + 1);
    }
    expect(tapeContents(finalConfig(runTuring(INCREMENT, [])))).toBe("1");
  });

  it("Find a 1 accepts strings with a 1, and never stops on the others", () => {
    for (const input of strings(8)) {
      expect(runTuring(FIND_ONE, symbols(input), 500).outcome, input).toBe(input.includes("1") ? "accept" : "running");
    }
  });
});

describe("drawings", () => {
  it("every machine is drawn with exactly its own arrows and all of its states (the reject state when it can reject)", () => {
    for (const { name, tm, shape } of SIMULATOR_MACHINES) {
      expect(arrowsOfShape(shape), name).toEqual(sortArrows(arrowsOfTuring(tm, SYMBOL_ORDER)));
      const rules = Object.values(tm.delta).flatMap((row) => Object.entries(row));
      const tapeAlphabet = new Set([...tm.alphabet, BLANK, ...rules.map(([read]) => read), ...rules.map(([, rule]) => rule.write)]);
      const canReject = tm.states.some((s) => s !== tm.accept && s !== tm.reject && [...tapeAlphabet].some((symbol) => !tm.delta[s]?.[symbol]));
      const expected = tm.states.filter((s) => s !== tm.reject || canReject);
      expect(shape.states.map((s) => s.id).sort(), name).toEqual(expected.sort());
    }
  });
});

describe("runs", () => {
  const runs = [recordZeroOne("0011"), recordZeroOne("0101")];

  it("record one move a step and end with the verdict", () => {
    expect(runs[0]!.at(-1)!.frame.result).toEqual({ accepted: true });
    expect(runs[1]!.at(-1)!.frame.result).toEqual({ accepted: false });
    expect(runs[0]!).toHaveLength(runTuring(ZERO_ONE, symbols("0011")).moves.length + 2);
  });

  it("only mark what the machine has, keep the tape on the stage, and point at real lines", () => {
    const simulations = SIMULATOR_MACHINES.flatMap(({ tm, shape }) =>
      ["", "0", "1", "0011", "1111111111", "0000000000", "0101010101"].map((input) => ({ shape, run: recordSimulation(tm, input) })),
    );
    for (const { shape, run } of [...runs.map((run) => ({ shape: ZERO_ONE_SHAPE, run })), ...simulations]) {
      for (const step of run) {
        checkAutomatonFrame(shape, step.frame);
        expect(step.caption.trim().length).toBeGreaterThan(10);
        for (const n of [step.line ?? []].flat()) expect(lines[n - 1]!.trim().length, `line ${n}`).toBeGreaterThan(0);
      }
    }
  });

  it("the simulator stops waiting on a machine that never stops, and says so", () => {
    const run = recordSimulation(FIND_ONE, "000");
    expect(run).toHaveLength(SIMULATOR_BUDGET + 1);
    expect(run.at(-1)!.frame.result).toEqual({ accepted: false, text: "Still running" });
  });
});
