/** The code shown beside the first player. timeline.test.ts runs it against the field's translator. */
export const GEN_SOURCE = `function gen(e: Expr, code: string[]): string {
  switch (e.kind) {
    case "id":
    case "num":
      return e.kind === "id" ? e.name : e.text; // no code: the name is the address
    case "neg": {
      const arg = gen(e.arg, code);
      const t = newTemp();
      code.push(\`\${t} = minus \${arg}\`);
      return t;
    }
    case "bin": {
      const left = gen(e.left, code);
      const right = gen(e.right, code);
      const t = newTemp();
      code.push(\`\${t} = \${left} \${e.op} \${right}\`);
      return t;
    }
  }
}`;

/** The code shown beside the second player: the textbook's semantic actions for backpatching (figure 6.43). */
export const BACKPATCH_SOURCE = `function cond(b: Bool): Lists {
  if (b.kind === "rel") {
    const t = [emit(\`if \${b.left} \${b.op} \${b.right} goto _\`)];
    const f = [emit("goto _")];
    return { t, f };
  }
  const left = cond(b.left);
  const m = nextInstr(); // where the right operand's code starts
  const right = cond(b.right);
  if (b.kind === "or") {
    backpatch(left.f, m); // left false: try the right operand
    return { t: [...left.t, ...right.t], f: right.f };
  }
  backpatch(left.t, m); // left true: the right operand decides
  return { t: right.t, f: [...left.f, ...right.f] };
}`;
