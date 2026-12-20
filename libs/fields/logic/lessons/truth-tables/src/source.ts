/** The code shown beside the player. timeline.test.ts runs this exact text and compares it with the shared evaluator. */
export const TABLE_SOURCE = `function truthTable(f: Formula, vars: string[]): Row[] {
  const rows: Row[] = [];
  for (let i = 0; i < 2 ** vars.length; i++) {
    const env: Record<string, boolean> = {};
    vars.forEach((name, k) => {
      env[name] = ((i >> (vars.length - 1 - k)) & 1) === 1;
    });
    rows.push({ env, value: evaluate(f, env) });
  }
  return rows;
}

function classify(f: Formula, vars: string[]) {
  const values = truthTable(f, vars).map((row) => row.value);
  if (values.every((v) => v)) return "tautology";
  if (values.some((v) => v)) return "satisfiable";
  return "contradiction";
}`;
