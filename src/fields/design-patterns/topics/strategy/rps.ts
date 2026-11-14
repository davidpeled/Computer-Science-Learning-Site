export type Move = "rock" | "paper" | "scissors";
export const MOVES: Move[] = ["rock", "paper", "scissors"];

/** Each move maps to the move that beats it. */
const beatenBy: Record<Move, Move> = { rock: "paper", paper: "scissors", scissors: "rock" };

export interface Strategy {
  choose(opponentHistory: Move[]): Move;
}

export class RandomStrategy implements Strategy {
  choose() {
    return MOVES[Math.floor(Math.random() * MOVES.length)]!;
  }
}

export class StubbornStrategy implements Strategy {
  choose(): Move {
    return "rock";
  }
}

export class CounterStrategy implements Strategy {
  choose(opponentHistory: Move[]) {
    const last = opponentHistory.at(-1);
    return last ? beatenBy[last] : "rock";
  }
}

export class Player {
  constructor(
    public name: string,
    private strategy: Strategy,
  ) {}

  setStrategy(strategy: Strategy) {
    this.strategy = strategy;
  }

  play(opponentHistory: Move[]): Move {
    return this.strategy.choose(opponentHistory);
  }
}
