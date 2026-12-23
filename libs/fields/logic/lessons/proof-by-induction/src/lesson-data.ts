import { branch, defineTree } from "@cs/visualization";

/** The table checks the claim for n = 0 to LAST. */
export const LAST = 5;

/** A tree in which every node has two children or none: 4 leaves (C, D, F, G) and 3 inner nodes (A, B, E). */
export const TREE = defineTree("binary-tree", branch("a", "A", branch("b", "B", branch("d", "D"), branch("e", "E", branch("f", "F"), branch("g", "G"))), branch("c", "C")));

/** Euler's polynomial: prime for n = 0 to 39, and then not. */
export const euler = (n: number) => n * n + n + 41;
