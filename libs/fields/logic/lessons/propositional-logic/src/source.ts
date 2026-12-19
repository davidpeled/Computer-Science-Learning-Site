/** The evaluator shown beside the player. timeline.test.ts runs this exact text and compares it with the shared evaluator. */
export const EVALUATE_SOURCE = `type Formula =
  | { kind: "var"; name: string }
  | { kind: "not"; arg: Formula }
  | { kind: "bin"; op: "and" | "or" | "implies" | "iff"; left: Formula; right: Formula };

function evaluate(f: Formula, env: Record<string, boolean>): boolean {
  switch (f.kind) {
    case "var":
      return env[f.name];
    case "not":
      return !evaluate(f.arg, env);
    case "bin": {
      const left = evaluate(f.left, env);
      const right = evaluate(f.right, env);
      if (f.op === "and") return left && right;
      if (f.op === "or") return left || right;
      if (f.op === "implies") return !left || right;
      return left === right; // iff
    }
  }
}`;
