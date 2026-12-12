/** The recognizer and the decider, as code. Each is the machine drawn above it (SEARCHER and DECIDER in ./machines). */
export const SEARCH_SOURCE = `// Recognizes "contains a 1": says yes, or runs forever.
function search(tape: string[]): boolean {
  let head = 0;
  while (true) {
    const symbol = tape[head] ?? "␣";
    if (symbol === "1") return true; // accept
    head += 1; // 0 or blank: keep walking right
  }
}`;

export const DECIDE_SOURCE = `// Decides "contains a 1": always stops with yes or no.
function decide(tape: string[]): boolean {
  let head = 0;
  while (true) {
    const symbol = tape[head] ?? "␣";
    if (symbol === "1") return true; // accept
    if (symbol === "␣") return false; // past the input: reject
    head += 1; // a 0: keep walking right
  }
}`;

/** Deciding a language from two recognizers, by running them in turns. The timeline runs SEARCHER and NO_ONE this way. */
export const DOVETAIL_SOURCE = `// yes accepts every w in L, no accepts every w not in L.
// Either one may run forever on the strings it does not accept.
function decide(w: string): boolean {
  const yes = start(recognizeL, w);
  const no = start(recognizeNotL, w);
  while (true) {
    yes.step(); // one move of each, in turn
    if (yes.accepted) return true;
    no.step();
    if (no.accepted) return false;
  }
}`;
