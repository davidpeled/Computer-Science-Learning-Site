/**
 * How every pattern is described, so all pattern lessons share one shape and
 * readers can compare patterns at a glance.
 */
export interface PatternProfile {
  /** One sentence: what the pattern lets you do. */
  intent: string;
  /** The pain you feel without it. */
  problem: string;
  /** The move the pattern makes. */
  solution: string;
  /** Who takes part and what each one is responsible for. */
  participants: { name: string; role: string }[];
  useWhen: string[];
  avoidWhen: string[];
  /** Slugs of related pattern topics in this field. */
  related?: string[];
}
