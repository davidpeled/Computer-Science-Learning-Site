import { describe, expect, it } from "vitest";
import { BLANK, arrowsOfShape, arrowsOfTuring, checkAutomatonFrame, runTuring, sortArrows, symbols } from "@cs/automata-shared";
import { LEVELS } from "./levels";
import {
  BOUNDED,
  BOUNDED_INPUT,
  BOUNDED_SHAPE,
  BOUNDED_SYMBOLS,
  FINITE,
  FINITE_INPUT,
  FINITE_SHAPE,
  PUSHDOWN,
  PUSHDOWN_INPUT,
  PUSHDOWN_SHAPE,
  pushLabel,
  recordBounded,
  recordFinite,
  recordPushdown,
  runFinite,
  runPushdown,
} from "./timeline";

/** Every string over `alphabet` up to `max` symbols long. */
function strings(alphabet: string[], max: number): string[] {
  const out = [""];
  let layer = [""];
  for (let n = 1; n <= max; n++) {
    layer = layer.flatMap((s) => alphabet.map((c) => s + c));
    out.push(...layer);
  }
  return out;
}

const counts = (s: string): [number, number, number] | undefined => {
  const m = /^(a*)(b*)(c*)$/.exec(s);
  return m ? [m[1]!.length, m[2]!.length, m[3]!.length] : undefined;
};
const isAnBn = (s: string) => {
  const c = counts(s);
  return !!c && c[0] === c[1] && c[2] === 0;
};
const isAnBnCn = (s: string) => {
  const c = counts(s);
  return !!c && c[0] === c[1] && c[1] === c[2];
};

describe("the finite automaton", () => {
  it("is right about aⁿbⁿ up to n = 2, and wrong for some longer string", () => {
    for (const s of strings(["a", "b"], 4)) expect(runFinite(FINITE, symbols(s)).accepted, s).toBe(isAnBn(s));
    expect(runFinite(FINITE, symbols(FINITE_INPUT)).accepted).toBe(false);
    expect(isAnBn(FINITE_INPUT)).toBe(true);
  });

  it("is drawn with exactly its own arrows", () => {
    const arrows = Object.entries(FINITE.delta).flatMap(([from, row]) => Object.entries(row).map(([label, to]) => ({ from, to: to!, label })));
    expect(arrowsOfShape(FINITE_SHAPE)).toEqual(sortArrows(arrows));
  });
});

describe("the pushdown automaton", () => {
  it("checks the a's against the b's but not the c's: it accepts exactly aⁿbⁿc⁺ and the empty string", () => {
    for (const s of strings(["a", "b", "c"], 7)) {
      const c = counts(s);
      const expected = s === "" || (!!c && c[0] === c[1] && c[0] > 0 && c[2] > 0);
      expect(runPushdown(symbols(s)).accepted, s).toBe(expected);
    }
  });

  it("is wrong about the lesson's input", () => {
    expect(runPushdown(symbols(PUSHDOWN_INPUT)).accepted).toBe(true);
    expect(isAnBnCn(PUSHDOWN_INPUT)).toBe(false);
  });

  it("is drawn with exactly its own rules", () => {
    const arrows = PUSHDOWN.rules.map((rule) => ({ from: rule.from, to: rule.to, label: pushLabel(rule) }));
    expect(arrowsOfShape(PUSHDOWN_SHAPE)).toEqual(sortArrows(arrows));
  });
});

describe("the linear-bounded automaton", () => {
  it("decides aⁿbⁿcⁿ: it stops on every input, with the right answer", () => {
    for (const s of strings(["a", "b", "c"], 9)) {
      expect(runTuring(BOUNDED, symbols(s)).outcome, s).toBe(isAnBnCn(s) ? "accept" : "reject");
    }
  });

  it("never writes outside its input: it only reads the blank on either side of it, as an end marker", () => {
    for (const s of strings(["a", "b", "c"], 8)) {
      const run = runTuring(BOUNDED, symbols(s));
      for (const move of run.moves) {
        expect(move.after.tape.length, s).toBeLessThanOrEqual(Math.max(1, s.length) + 2);
        if (move.read === BLANK) expect(move.rule?.write ?? BLANK, s).toBe(BLANK);
      }
    }
  });

  it("is drawn with exactly its own arrows, and its reject state", () => {
    expect(arrowsOfShape(BOUNDED_SHAPE)).toEqual(sortArrows(arrowsOfTuring(BOUNDED, BOUNDED_SYMBOLS)));
    expect(BOUNDED_SHAPE.states.map((s) => s.id).sort()).toEqual([...BOUNDED.states].sort());
  });
});

describe("timelines", () => {
  const players = [
    { name: "finite", shape: FINITE_SHAPE, timeline: recordFinite() },
    { name: "pushdown", shape: PUSHDOWN_SHAPE, timeline: recordPushdown() },
    { name: "bounded", shape: BOUNDED_SHAPE, timeline: recordBounded() },
  ];

  it("every frame is valid for its machine and every step has a caption", () => {
    for (const { name, shape, timeline } of players) {
      for (const step of timeline) {
        expect(() => checkAutomatonFrame(shape, step.frame), name).not.toThrow();
        expect(step.caption.length, name).toBeGreaterThan(20);
        expect(step.caption, name).not.toContain("TODO");
      }
    }
  });

  it("each ends on its verdict, in words", () => {
    const [finite, pushdown, bounded] = players.map((p) => p.timeline.at(-1)!.frame.result);
    expect(finite).toEqual({ accepted: false, text: "Rejected, wrongly" });
    expect(pushdown).toEqual({ accepted: true, text: "Accepted, wrongly" });
    expect(bounded?.accepted).toBe(true);
    expect(runTuring(BOUNDED, symbols(BOUNDED_INPUT)).outcome).toBe("accept");
  });
});

describe("the levels", () => {
  it("lists all four, outermost first, each with somewhere to go", () => {
    expect(LEVELS.map((level) => level.type)).toEqual([0, 1, 2, 3]);
    for (const level of LEVELS) expect(level.lessons.length, level.name).toBeGreaterThan(0);
  });

  it("links only to site paths or this page's anchors", () => {
    for (const level of LEVELS) {
      for (const { to } of [...level.lessons, ...(level.where ? [level.where] : [])]) expect(to, level.name).toMatch(/^(\/[a-z-]+(\/[a-z-]+)?(#[a-z-]+)?|#[a-z-]+)$/);
    }
  });
});
