/** The loop beside the first player. timeline.ts points into it, and solver.test.ts runs it. */
export const LOOP_SOURCE = `function solve(clauses, sat, theory) {
  while (true) {
    const chosen = sat(clauses);       // which facts to make true
    if (!chosen) return null;          // no choice is left
    const answer = theory(chosen);     // can numbers do that?
    if (answer.values) return answer.values;
    clauses.push(answer.clash.map(not)); // never choose these together again
  }
}`;

/** A question for a real solver, in the SMT-LIB language that most of them read. */
export const SMTLIB_SOURCE = `; Can clamp leave x outside the range, although lo <= hi?
(declare-const x Int)  (declare-const lo Int)  (declare-const hi Int)
(define-fun x1 () Int (ite (< x lo) lo x))     ; after the first line
(define-fun x2 () Int (ite (> x1 hi) hi x1))   ; after the second line
(assert (<= lo hi))
(assert (not (and (<= lo x2) (<= x2 hi))))     ; the goal is wrong
(check-sat)                                    ; unsat: no such values`;
