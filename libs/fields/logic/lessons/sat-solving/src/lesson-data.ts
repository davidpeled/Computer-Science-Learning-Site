import type { Clause } from "./dpll";

/**
 * Which packages to install. a = version 2 of an app, d = version 1 of it, b and c = libraries. Each rule is
 * one clause.
 */
export const PACKAGES: readonly { clause: Clause; rule: string }[] = [
  { clause: ["a", "d"], rule: "Install version 2 (a) or version 1 (d) of the app" },
  { clause: ["¬a", "b"], rule: "Version 2 needs library b" },
  { clause: ["¬a", "c"], rule: "Version 2 needs library c" },
  { clause: ["¬b", "¬c"], rule: "Libraries b and c cannot be installed together" },
  { clause: ["¬d", "b"], rule: "Version 1 needs library b" },
];
export const PACKAGE_CLAUSES: readonly Clause[] = PACKAGES.map(({ clause }) => clause);

/** A set of clauses that no assignment satisfies. */
export const IMPOSSIBLE: readonly Clause[] = [
  ["¬a", "b"],
  ["¬a", "¬b"],
  ["a", "b", "c"],
  ["a", "b", "¬c"],
  ["a", "¬b", "c"],
  ["a", "¬b", "¬c"],
];
