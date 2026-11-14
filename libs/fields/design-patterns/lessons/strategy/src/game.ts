import { CounterStrategy, RandomStrategy, StubbornStrategy, type Move, type Player, type Strategy } from "./rps";

/** Rules of the game, kept out of rps.ts so that file shows only the pattern. */
export type Outcome = "you" | "rival" | "draw";

const BEATS: Record<Move, Move> = { rock: "scissors", paper: "rock", scissors: "paper" };

/** Who wins when `you` plays against `rival`? */
export function judge(you: Move, rival: Move): Outcome {
  if (you === rival) return "draw";
  return BEATS[you] === rival ? "you" : "rival";
}

export interface Round {
  you: Move;
  rival: Move;
  outcome: Outcome;
}

/**
 * Play `count` more rounds. Each side is shown only the other side's moves, as in rps.ts.
 * Returns the whole history, including the new rounds; the history passed in is not changed.
 */
export function playRounds(you: Player, rival: Player, history: readonly Round[], count: number): Round[] {
  const rounds = [...history];
  for (let i = 0; i < count; i++) {
    const yourMove = you.play(rounds.map((r) => r.rival));
    const rivalMove = rival.play(rounds.map((r) => r.you));
    rounds.push({ you: yourMove, rival: rivalMove, outcome: judge(yourMove, rivalMove) });
  }
  return rounds;
}

export function tally(rounds: readonly Round[]): Record<Outcome, number> {
  const score: Record<Outcome, number> = { you: 0, draw: 0, rival: 0 };
  for (const round of rounds) score[round.outcome]++;
  return score;
}

export const STRATEGY_KINDS = ["random", "stubborn", "counter"] as const;
export type StrategyKind = (typeof STRATEGY_KINDS)[number];

/** The class name shown in the lesson, and a way to build one. */
export const STRATEGIES: Record<StrategyKind, { className: string; create: () => Strategy }> = {
  random: { className: "RandomStrategy", create: () => new RandomStrategy() },
  stubborn: { className: "StubbornStrategy", create: () => new StubbornStrategy() },
  counter: { className: "CounterStrategy", create: () => new CounterStrategy() },
};
