import { Hand, HandFist, Scissors, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { Button, Panel, Segmented, cn } from "@cs/design-system";
import { STRATEGIES, STRATEGY_KINDS, playRounds, tally, type Round, type StrategyKind } from "./game";
import { Player, type Move } from "./rps";

const moveIcon: Record<Move, LucideIcon> = { rock: HandFist, paper: Hand, scissors: Scissors };
const strategyOptions = STRATEGY_KINDS.map((kind) => ({ value: kind, label: STRATEGIES[kind].className.replace("Strategy", "") }));

/**
 * The lesson's playground: two real Player objects from rps.ts, each holding a Strategy
 * you can swap while the game runs. Playing a round is high-frequency, so nothing here animates.
 */
export function StrategyArena() {
  const [you] = useState(() => new Player("You", STRATEGIES.random.create()));
  const [rival] = useState(() => new Player("Rival", STRATEGIES.stubborn.create()));
  const [yourKind, setYourKind] = useState<StrategyKind>("random");
  const [rivalKind, setRivalKind] = useState<StrategyKind>("stubborn");
  const [rounds, setRounds] = useState<Round[]>([]);
  const [lastCall, setLastCall] = useState('you.setStrategy(new RandomStrategy())');

  function choose(who: "you" | "rival", kind: StrategyKind) {
    if (who === "you") {
      setYourKind(kind);
      you.setStrategy(STRATEGIES[kind].create());
    } else {
      setRivalKind(kind);
      rival.setStrategy(STRATEGIES[kind].create());
    }
    setLastCall(`${who}.setStrategy(new ${STRATEGIES[kind].className}())`);
  }

  function play(count: number) {
    setRounds(playRounds(you, rival, rounds, count));
  }

  const last = rounds.at(-1);
  const score = tally(rounds);

  return (
    <Panel className="p-5 sm:p-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <Side
          title="You"
          kind={yourKind}
          onKind={(kind) => choose("you", kind)}
          move={last?.you}
          won={last?.outcome === "you"}
        />
        <Side
          title="Rival"
          kind={rivalKind}
          onKind={(kind) => choose("rival", kind)}
          move={last?.rival}
          won={last?.outcome === "rival"}
        />
      </div>

      <p aria-live="polite" className="mt-6 min-h-[1.75rem] text-center text-lg font-semibold text-ink">
        {last ? (last.outcome === "draw" ? "Draw" : last.outcome === "you" ? "You win this round" : "Rival wins this round") : "Press Play round to start."}
      </p>

      <dl className="tabular mx-auto mt-3 grid max-w-sm grid-cols-3 gap-3 text-center">
        <Score label="You" value={score.you} />
        <Score label="Draws" value={score.draw} />
        <Score label="Rival" value={score.rival} />
      </dl>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        <Button intent="accent" onClick={() => play(1)}>
          Play round
        </Button>
        <Button intent="secondary" onClick={() => play(10)}>
          Play 10 rounds
        </Button>
        <Button intent="ghost" onClick={() => setRounds([])} disabled={rounds.length === 0}>
          Reset score
        </Button>
      </div>

      <p className="mt-6 rounded-control bg-surface-sunken px-4 py-2.5 text-center font-mono text-xs text-ink-soft">
        Last change: <span className="text-ink">{lastCall}</span>
      </p>
    </Panel>
  );
}

function Side({
  title,
  kind,
  onKind,
  move,
  won,
}: {
  title: string;
  kind: StrategyKind;
  onKind: (kind: StrategyKind) => void;
  move?: Move;
  won: boolean;
}) {
  const Icon = move ? moveIcon[move] : undefined;
  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-sm font-semibold text-ink">{title}'s strategy</p>
      <Segmented aria-label={`${title}'s strategy`} options={strategyOptions} value={kind} onValueChange={onKind} />
      <div
        className={cn(
          "grid size-28 place-items-center rounded-stage bg-surface-sunken text-ink-soft ring-2 ring-transparent",
          won && "text-ink ring-viz-settled",
        )}
      >
        {Icon ? <Icon aria-hidden className="size-12" strokeWidth={1.5} /> : <span aria-hidden className="text-2xl text-ink-muted">?</span>}
      </div>
      <p className="h-5 text-sm text-ink-soft">{move ? `${title} played ${move}` : "No move yet"}</p>
    </div>
  );
}

function Score({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-control bg-surface-sunken px-3 py-2">
      <dt className="text-xs text-ink-muted">{label}</dt>
      <dd className="text-xl font-bold text-ink">{value}</dd>
    </div>
  );
}
