/** The three versions the agent writes, as code that runs. The page shows `code`, and timeline.test.ts checks that it does what `split` does. */

export interface Bill {
  total: number;
  people: number;
}

export type PromiseId = "each" | "sum" | "fair";

/** The three `ensures` lines of the contract, as checks on one bill. */
export const PROMISES: Record<PromiseId, (bill: Bill, shares: number[]) => boolean> = {
  each: ({ people }, shares) => shares.length === people,
  sum: ({ total }, shares) => shares.reduce((a, b) => a + b, 0) === total,
  fair: (_, shares) => Math.max(...shares) <= Math.min(...shares) + 1,
};
export const PROMISE_IDS = Object.keys(PROMISES) as PromiseId[];

export interface Version {
  id: "v1" | "v2" | "v3";
  /** The body as shown, without declarations. At most 32 characters a line. */
  code: string[];
  split: (bill: Bill) => number[];
  /** The promise Dafny could not prove. Taken from real runs, and backed by a failing bill in the test. */
  unproved: PromiseId | null;
}

const shareOf = ({ total, people }: Bill) => Math.floor(total / people);
const extraOf = ({ total, people }: Bill) => total % people;

export const VERSIONS: [Version, Version, Version] = [
  {
    id: "v1",
    code: ["share = floor(total / people);", "for (let i = 0; i < people; i++)", "  shares.push(share);"],
    split: (bill) => Array.from({ length: bill.people }, () => shareOf(bill)),
    unproved: "sum",
  },
  {
    id: "v2",
    code: ["share = floor(total / people);", "extra = total % people;", "for (let i = 1; i < people; i++)", "  shares.push(share);", "shares.push(share + extra);"],
    split: (bill) => Array.from({ length: bill.people }, (_, i) => shareOf(bill) + (i === bill.people - 1 ? extraOf(bill) : 0)),
    unproved: "fair",
  },
  {
    id: "v3",
    code: ["share = floor(total / people);", "extra = total % people;", "one = (i) => i < extra ? 1 : 0;", "for (let i = 0; i < people; i++)", "  shares.push(share + one(i));"],
    split: (bill) => Array.from({ length: bill.people }, (_, i) => shareOf(bill) + (i < extraOf(bill) ? 1 : 0)),
    unproved: null,
  },
];

/** The tests the agent wrote for itself. Every bill divides evenly, so every version passes. */
export const AGENT_TESTS: Bill[] = [
  { total: 1000, people: 4 },
  { total: 900, people: 3 },
  { total: 500, people: 5 },
  { total: 1200, people: 6 },
];

export const keeps = (version: Version, promise: PromiseId, bill: Bill) => PROMISES[promise](bill, version.split(bill));

/** The first bill from 1.00 upwards that breaks a promise, or null when none up to the limits does. */
export function brokenBill(version: Version, promise: PromiseId, maxTotal = 300, maxPeople = 12): Bill | null {
  for (let total = 100; total <= maxTotal; total++) {
    for (let people = 1; people <= maxPeople; people++) {
      if (!keeps(version, promise, { total, people })) return { total, people };
    }
  }
  return null;
}
