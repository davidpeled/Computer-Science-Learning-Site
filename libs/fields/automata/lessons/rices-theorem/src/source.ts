/** Rice's theorem's proof as code: a decider for any non-trivial property would decide acceptance. */
export const SOURCE = `// P: a property of the language a program accepts, true for some programs, false for others.
// Suppose this existed: true if the language M accepts has property P.
declare function hasP(M: Program): boolean;

// The empty language lacks P (if it has P, use "not P"), and MP's language has it.
declare const MP: Program;

// Then this would decide acceptance.
function accepts(M: Program, w: string): boolean {
  const Mprime: Program = (x) => {
    if (M(w) !== "accept") return "reject"; // M rejects or loops: M′ accepts nothing
    return MP(x); // M accepted w: M′ accepts what MP accepts
  };
  return hasP(Mprime); // true exactly when M accepts w
}`;
