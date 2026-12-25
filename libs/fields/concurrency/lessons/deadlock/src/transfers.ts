/** Two accounts, each with a lock. */
export type Account = "ana" | "ben";
export type Transfer = 1 | 2;

/** How far each transfer is: 0 holds nothing, 1 holds its first lock, 2 has had both, moved the money and is done. */
export interface Situation {
  1: 0 | 1 | 2;
  2: 0 | 1 | 2;
}

/** Which lock each transfer takes first and second. */
export type Plan = Record<Transfer, readonly [Account, Account]>;

/** Transfer 1 goes from Ana to Ben and transfer 2 from Ben to Ana, and each locks the sender first. */
export const SENDER_FIRST: Plan = { 1: ["ana", "ben"], 2: ["ben", "ana"] };
/** Both lock Ana's account first. */
export const SAME_ORDER: Plan = { 1: ["ana", "ben"], 2: ["ana", "ben"] };

const other = (me: Transfer): Transfer => (me === 1 ? 2 : 1);

/** Who holds an account's lock. */
export function holder(plan: Plan, at: Situation, account: Account): Transfer | null {
  for (const me of [1, 2] as const) if (at[me] === 1 && plan[me][0] === account) return me;
  return null;
}

/** The lock a transfer needs next, or null when it is done. */
export const wants = (plan: Plan, at: Situation, me: Transfer): Account | null => (at[me] === 2 ? null : plan[me][at[me]]!);

/** Taking the second lock, moving the money and giving both locks back is one step here: nobody can stop it any more. */
export function moves(plan: Plan, at: Situation): { who: Transfer; to: Situation }[] {
  return ([1, 2] as const).flatMap((me) => {
    const need = wants(plan, at, me);
    if (need === null || holder(plan, at, need) === other(me)) return [];
    return [{ who: me, to: { ...at, [me]: at[me] + 1 } as Situation }];
  });
}

export const key = (at: Situation) => `s${at[1]}${at[2]}`;
export const isDone = (at: Situation) => at[1] === 2 && at[2] === 2;

export interface Arrow {
  from: string;
  to: string;
  who: Transfer;
}

/** Every situation that can be reached, and every move between them. */
export function reach(plan: Plan): { situations: Map<string, Situation>; arrows: Arrow[]; stuck: string[] } {
  const start: Situation = { 1: 0, 2: 0 };
  const situations = new Map([[key(start), start]]);
  const arrows: Arrow[] = [];
  const stuck: string[] = [];
  for (const [from, at] of situations) {
    const next = moves(plan, at);
    if (next.length === 0 && !isDone(at)) stuck.push(from);
    for (const { who, to } of next) {
      arrows.push({ from, to: key(to), who });
      if (!situations.has(key(to))) situations.set(key(to), to);
    }
  }
  return { situations, arrows, stuck };
}
