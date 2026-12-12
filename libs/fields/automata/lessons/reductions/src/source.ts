/** The reduction from the halting problem to acceptance, as code. The timeline points at its lines. */
export const SOURCE = `// Suppose this existed: true if program M accepts input w.
declare function accepts(M: Program, w: string): boolean;

// Then this would decide the halting problem.
function halts(M: Program, w: string): boolean {
  // f: build M′ from M. It is only new text: M is not run here.
  const Mprime: Program = (x) => {
    M(x); // if M runs forever on x, so does M′
    return "accept"; // M stopped, whatever it answered
  };
  return accepts(Mprime, w); // true exactly when M halts on w
}`;
