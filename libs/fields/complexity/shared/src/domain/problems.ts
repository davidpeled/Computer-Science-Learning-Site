import type { ClassProblem } from "./class-map-frame";

export interface KnownProblem extends ClassProblem {
  /** The full name, for tables. */
  name: string;
  /** The yes/no question, in one plain sentence. */
  question: string;
}

const problem = (id: string, label: string, region: ClassProblem["region"], name: string, question: string): KnownProblem => ({
  id,
  label,
  region,
  name,
  question,
});

/**
 * Well-known decision problems and where they sit on the class map. Lessons pick the ones they need, in the order
 * they want them to fill their region's slots: `defineClassMap([PROBLEMS.sat, PROBLEMS.clique])`.
 * A problem's region is its best known place: "npc" means proven NP-complete, "np" means in NP and not known to be
 * either easy or NP-complete, and so on.
 */
export const PROBLEMS = {
  ureach: problem("ureach", "UReach", "l", "Undirected reachability", "In this undirected graph, is there a path from s to t?"),
  parens: problem("parens", "Parens", "l", "Balanced brackets", "Is every bracket in this string closed in the right order?"),
  reach: problem("reach", "Reach", "nl", "Directed reachability", "In this graph of one-way roads, is there a path from s to t?"),
  twoSat: problem("twoSat", "2-SAT", "nl", "2-SAT", "Can this formula, where every clause has two literals, be made true?"),
  primes: problem("primes", "PRIMES", "p", "Primality", "Is this number prime?"),
  twoCol: problem("twoCol", "2-COL", "p", "2-coloring", "Can the nodes get one of two colors so that no road joins two of the same color?"),
  matching: problem("matching", "Matching", "p", "Perfect matching", "Can everyone be paired with a partner they are connected to?"),
  linProg: problem("linProg", "LinProg", "p", "Linear programming", "Do these linear inequalities have a solution?"),
  factor: problem("factor", "Factor", "npconp", "Factoring", "Does this number have a factor smaller than k?"),
  graphIso: problem("graphIso", "GraphIso", "np", "Graph isomorphism", "Are these two graphs the same graph with the nodes renamed?"),
  sat: problem("sat", "SAT", "npc", "Satisfiability", "Can the variables of this formula be set so that it comes out true?"),
  threeCol: problem("threeCol", "3-COL", "npc", "3-coloring", "Can the nodes get one of three colors so that no road joins two of the same color?"),
  clique: problem("clique", "Clique", "npc", "Clique", "Does this graph have k nodes that are all joined to each other?"),
  hamCycle: problem("hamCycle", "HamCycle", "npc", "Hamiltonian cycle", "Is there a round trip that visits every node exactly once?"),
  tsp: problem("tsp", "TSP", "npc", "Traveling salesperson (decision)", "Is there a round trip through every city that costs at most k?"),
  sudoku: problem("sudoku", "Sudoku", "npc", "Sudoku (n² × n² grids)", "Can this partly filled grid be completed?"),
  taut: problem("taut", "TAUT", "conp", "Tautology", "Is this formula true for every setting of its variables?"),
  unsat: problem("unsat", "UNSAT", "conp", "Unsatisfiability", "Is this formula false for every setting of its variables?"),
  qbf: problem("qbf", "QBF", "pspace", "Quantified Boolean formulas", "Is this formula with 'for all' and 'there exists' in front true?"),
  geography: problem("geography", "Geogr.", "pspace", "Generalized geography", "In this game of naming places, does the first player have a winning strategy?"),
  chess: problem("chess", "Chess", "exptime", "Chess on an n × n board", "From this position, can White force a win?"),
  go: problem("go", "Go", "exptime", "Go (Japanese rules) on an n × n board", "From this position, can Black force a win?"),
  regexEq: problem("regexEq", "RegexEq", "expspace", "Regular expressions with squaring", "Do these two regular expressions, which may square a part, match the same strings?"),
  halting: problem("halting", "Halting", "undecidable", "The halting problem", "Does this program stop on this input?"),
  progEq: problem("progEq", "ProgEq", "undecidable", "Program equivalence", "Do these two programs give the same output on every input?"),
  tiling: problem("tiling", "Tiling", "undecidable", "Wang tiling", "Can copies of these square tiles, matching edge colors, cover the whole plane?"),
  dioph: problem("dioph", "Dioph.", "undecidable", "Hilbert's tenth problem", "Does this polynomial equation have a solution in whole numbers?"),
} satisfies Record<string, KnownProblem>;
