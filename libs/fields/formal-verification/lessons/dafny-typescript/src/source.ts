/**
 * The code on this page. CONTRACT, FINAL and WEAK are annotated for LemmaScript, which turns them into Dafny.
 * FINAL and WEAK were checked with lemmascript 0.6.24 and Dafny 4.11.0: "4 verified, 0 errors" and "1 verified, 0 errors".
 * After changing one, run `lsc gen --backend=dafny <file>.ts` and `dafny verify <file>.dfy` on it again.
 */

const PROMISES = String.raw`  //@ verify
  //@ type total nat
  //@ type people nat
  //@ requires people > 0
  //@ ensures \result.length === people
  //@ ensures sum(\result) === total
  //@ ensures forall(i: nat, forall(j: nat, i < people && j < people ==> \result[i] <= \result[j] + 1))`;

/** What the person asks for: the signature and the promises, with the body left to the agent. */
export const CONTRACT_SOURCE = `export function splitBill(total: number, people: number): number[] {
${PROMISES}

  // the agent writes this part
}`;

/** The third version, complete with what the proof needs. */
export const FINAL_SOURCE = String.raw`export function sum(shares: number[]): number {
  //@ verify
  //@ decreases shares.length
  if (shares.length === 0) return 0;
  return sum(shares.slice(0, shares.length - 1)) + shares[shares.length - 1];
}

export function splitBill(total: number, people: number): number[] {
${PROMISES}
  const share = Math.floor(total / people);
  const extra = total % people;
  const shares: number[] = [];
  for (let i = 0; i < people; i++) {
    //@ invariant 0 <= i && i <= people
    //@ invariant shares.length === i
    //@ invariant sum(shares) === share * i + Math.min(i, extra)
    //@ invariant forall(k: nat, k < i ==> share <= shares[k] && shares[k] <= share + 1)
    const one = i < extra ? 1 : 0;
    shares.push(share + one);
  }
  return shares;
}`;

/** Nobody pays anything, and the verifier is happy: the promise says too little. */
export const WEAK_SOURCE = String.raw`export function splitBill(total: number, people: number): number[] {
  //@ verify
  //@ type total nat
  //@ type people nat
  //@ requires people > 0
  //@ ensures \result.length === people
  const shares: number[] = [];
  for (let i = 0; i < people; i++) {
    //@ invariant 0 <= i && i <= people
    //@ invariant shares.length === i
    shares.push(0);
  }
  return shares;
}`;

/** What Dafny prints for the first version, shortened to the lines that matter. */
export const DAFNY_OUTPUT = `Error: a postcondition could not be proved on this return path
   |   return shares;

Related location: this is the postcondition that could not be proved
   |   ensures (sum(res) == total)

Dafny program verifier finished with 3 verified, 1 error`;

/** The bug behind CVE-2026-39410, in two lines. timeline.test.ts runs it. */
export const TRIM_SOURCE = String.raw`const name = "\u00a0__Host-session"; // starts with a non-breaking space
name.trim() === "__Host-session";     // true`;

export const COMMANDS_SOURCE = `npm install -g lemmascript                   # and install Dafny 4
lsc gen --backend=dafny src/split-bill.ts     # writes split-bill.dfy
lsc check --backend=dafny src/split-bill.ts   # proves it, or says what is missing
lsc regen --backend=dafny src/split-bill.ts   # after an edit, keeps your proofs`;
