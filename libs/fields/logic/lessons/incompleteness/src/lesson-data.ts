/** The formula the lesson encodes: ¬(0 = S0), "0 is not 1", in the symbols of arithmetic. */
export const ENCODED = "¬(0=S0)";

/** The symbols of a small language of arithmetic and the digit each one gets. */
export const CODE: Record<string, number> = { "¬": 1, "→": 2, "∀": 3, "(": 4, ")": 5, "=": 6, "0": 7, S: 8, x: 9 };

/** A few formulas with one free variable x, the start of the endless list φ0, φ1, φ2, … */
export const FORMULAS: { label: string; text: string; holds: (n: number) => boolean }[] = [
  { label: "x=0", text: "x = 0", holds: (n) => n === 0 },
  { label: "x>1", text: "x > 1", holds: (n) => n > 1 },
  { label: "x≠2", text: "x ≠ 2", holds: (n) => n !== 2 },
  { label: "even", text: "x is even", holds: (n) => n % 2 === 0 },
];
