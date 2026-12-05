import { createRecorder, type Timeline } from "@cs/visualization";
import { ALL_CLASSES, CLASS_CURVES, curve, defineChart, growthFrame, type GrowthCurve, type GrowthFrame } from "@cs/complexity-shared";

/** The running example: code that takes 3 steps per item plus 8 steps of setup. */
export const F: GrowthCurve = { id: "f", label: "3n + 8", terms: [{ fn: "n", coef: 3 }, { fn: "1", coef: 8 }] };
/** Input sizes the example is "measured" at. */
export const MEASURED = [2, 4, 8, 12, 16] as const;

export const BIG_O_CHART = defineChart({
  xLabel: "n",
  yLabel: "steps",
  xMax: 20,
  yMax: 100,
  curves: [F, CLASS_CURVES.linear, curve("four", "4n", "n", 4), CLASS_CURVES.quadratic],
});

/** The smallest whole n from which `upper` stays at or above `lower`, checked up to `limit`. */
export function crossover(lower: (n: number) => number, upper: (n: number) => number, limit = 1000): number | undefined {
  for (let n = 1; n <= limit; n++) {
    let holds = true;
    for (let m = n; m <= limit; m++) {
      if (upper(m) < lower(m)) {
        holds = false;
        break;
      }
    }
    if (holds) return n;
  }
  return undefined;
}

const f = (n: number) => 3 * n + 8;

/** Big O: 3n + 8 is O(n), because 4n is above it from n₀ = 8 on; n² is not O(n). */
export function recordBigO(): Timeline<GrowthFrame> {
  const rec = createRecorder<GrowthFrame>();
  const points = MEASURED.map((n) => ({ id: `p${n}`, n, cost: f(n) }));
  const frame = growthFrame({ hidden: ["f", "linear", "four", "quadratic"], points });

  rec.step(frame, `Some code is run on inputs of size ${MEASURED.join(", ")} and its steps are counted: ${MEASURED.map(f).join(", ")}.`);

  frame.hidden = ["linear", "four", "quadratic"];
  frame.marks = { f: "focus" };
  rec.step(frame, `They fit 3n + 8 exactly: three steps per item, plus eight steps of setup.`);

  frame.hidden = ["four", "quadratic"];
  frame.marks = { f: "focus", linear: "accent" };
  rec.step(frame, `We want to say "it grows like n". But 3n + 8 is above n everywhere, so "at most n" is not true as it stands.`);

  frame.hidden = ["linear", "quadratic"];
  frame.marks = { f: "focus", four: "accent" };
  rec.step(frame, `Big O allows a constant factor. Take c = 4: the line 4n starts below 3n + 8, but it rises faster.`);

  const n0 = crossover(f, (n) => 4 * n)!;
  frame.threshold = { n: n0, label: `n₀ = ${n0}` };
  frame.marks = { f: "settled", four: "accent" };
  rec.step(frame, `From n₀ = ${n0} on, 4n ≥ 3n + 8 and stays there forever. That is all Big O asks: 3n + 8 is O(n).`);

  const n0sq = crossover(f, (n) => n * n)!;
  frame.hidden = ["linear", "four"];
  frame.threshold = { n: n0sq, label: `n₀ = ${n0sq}` };
  frame.marks = { f: "settled", quadratic: "accent" };
  rec.step(
    frame,
    `3n + 8 is also O(n²): n² is above it from n = ${n0sq} on. Big O is only an upper bound, so it is true but loose. We quote the tightest one we can prove, O(n).`,
  );

  frame.hidden = ["f", "linear"];
  frame.threshold = { n: 4, label: "n = c" };
  frame.marks = { four: "accent", quadratic: "change" };
  rec.step(
    frame,
    `The other way round fails: n² is not O(n). Whatever constant c you choose, n² passes c·n at n = c and never comes back. Here c = 4.`,
  );
  return rec.done();
}

export const LITTLE_O_CHART = defineChart({
  xLabel: "n",
  yLabel: "steps",
  xMax: 20,
  yMax: 60,
  curves: [
    curve("f2", "2n", "n", 2),
    curve("q1", "n²", "n^2"),
    curve("q4", "n²/4", "n^2", 1 / 4),
    curve("q8", "n²/8", "n^2", 1 / 8),
    CLASS_CURVES.linear,
  ],
});

/** Little o: 2n = o(n²), since every c·n² overtakes it eventually; but 2n is not o(n). */
export function recordLittleO(): Timeline<GrowthFrame> {
  const rec = createRecorder<GrowthFrame>();
  const frame = growthFrame({ hidden: ["q1", "q4", "q8", "linear"], marks: { f2: "focus" } });
  const twoN = (n: number) => 2 * n;

  rec.step(frame, `Take 2n, and ask whether it grows strictly slower than n². Big O is happy with one constant c; little o asks for every c > 0, however small.`);

  const steps: [string, number, string][] = [
    ["q1", 1, "c = 1"],
    ["q4", 1 / 4, "c = ¼"],
    ["q8", 1 / 8, "c = ⅛"],
  ];
  steps.forEach(([id, c, name], index) => {
    const n0 = crossover(twoN, (n) => c * n * n)!;
    frame.hidden = steps.filter((_, i) => i > index).map(([other]) => other).concat("linear");
    frame.marks = { f2: "focus", ...Object.fromEntries(steps.slice(0, index).map(([other]) => [other, "dim" as const])), [id]: "accent" };
    frame.threshold = { n: n0, label: `n₀ = ${n0}` };
    rec.step(
      frame,
      index === 0
        ? `${name}: n² is above 2n from n₀ = ${n0} on.`
        : index === 1
          ? `${name}: a flatter curve, but it still gets above 2n, from n₀ = ${n0} on.`
          : `${name}: flatter still, and it catches up at n₀ = ${n0}. Every smaller c moves n₀ further right, but there always is one.`,
    );
  });

  frame.hidden = ["linear"];
  frame.marks = { f2: "settled", q1: "accent", q4: "accent", q8: "accent" };
  delete frame.threshold;
  rec.step(frame, `So 2n = o(n²). Another way to see it: 2n / n² = 2 / n, which shrinks towards 0 as n grows.`);

  frame.hidden = ["q1", "q4", "q8"];
  frame.marks = { f2: "focus", linear: "accent" };
  rec.step(
    frame,
    `Now compare 2n with n. It is O(n), but not o(n): for c = 1, the line n never gets above 2n. The ratio 2n / n stays at 2, it never shrinks to 0.`,
  );
  return rec.done();
}

/** The overview: every class on one chart. */
export const LADDER_CHART = defineChart({
  xLabel: "n",
  yLabel: "steps",
  xMax: 16,
  yMax: 64,
  curves: ALL_CLASSES,
});
