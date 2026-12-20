/** The substitution shown beside the player. timeline.test.ts runs this exact text. */
export const SUBSTITUTE_SOURCE = `// φ[t/x]: replace the free x's of φ by t. Refuse when t's variable would be
// captured by a quantifier above it: then t is not free for x in φ.
function substitute(phi: Formula, x: string, t: Term, bound: string[] = []): Formula {
  switch (phi.kind) {
    case "atom":
      return { ...phi, args: phi.args.map((arg) => {
        if (arg.kind !== "var" || arg.name !== x) return arg; // not x: keep it
        if (t.kind === "var" && bound.includes(t.name)) {
          throw new Error(\`\${t.name} would be captured: not free for \${x}\`);
        }
        return t; // a free x: replace it
      }) };
    case "not":
      return { kind: "not", arg: substitute(phi.arg, x, t, bound) };
    case "implies":
      return { kind: "implies", left: substitute(phi.left, x, t, bound), right: substitute(phi.right, x, t, bound) };
    default: // ∀ or ∃
      if (phi.variable === x) return phi; // x is bound here: no free x below
      return { ...phi, body: substitute(phi.body, x, t, [...bound, phi.variable]) };
  }
}`;
