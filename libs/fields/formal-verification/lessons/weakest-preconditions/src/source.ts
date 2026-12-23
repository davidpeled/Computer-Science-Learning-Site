/** The programs of this lesson. The field's own parser reads the first two, so the players work on this text. */
export const CLAMP_SOURCE = `if (x < lo) x = lo;
if (x > hi) x = hi;`;

export const MULTIPLY_SOURCE = `r = 0;
i = 0;
while (i < n) {
  r = r + m;
  i = i + 1;
}`;

/** The weakest precondition as a function. The lesson shows it, and timeline.test.ts runs it. */
export const WP_SOURCE = `function wp(statement, after) {
  switch (statement.kind) {
    case "assign": // x = e: put e for x
      return replace(after, statement.name, statement.value);
    case "sequence": // the last one first
      return wp(statement.first, wp(statement.second, after));
    case "if": // each branch, knowing how the test went
      return and(
        implies(statement.test, wp(statement.then, after)),
        implies(not(statement.test), wp(statement.else, after)),
      );
    case "while": { // a person gives the invariant
      const { invariant, test, body } = statement;
      prove(implies(and(invariant, test), wp(body, invariant)));
      prove(implies(and(invariant, not(test)), after));
      return invariant;
    }
  }
}`;
