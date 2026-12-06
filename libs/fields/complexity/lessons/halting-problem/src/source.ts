/** The code shown beside the visualization. `timeline.ts` points into it (see timeline.test.ts). */
export const SOURCE = `// Suppose someone wrote this. It always returns, and it is always right:
// true if program(input) would stop, false if it would run forever.
declare function halts(program: string, input: string): boolean;

function paradox(program: string): void {
  if (halts(program, program)) {
    while (true) {} // halts said "it stops", so never stop
  }
  // halts said "it runs forever", so stop right away
}

const src = paradox.toString();
paradox(src);`;
