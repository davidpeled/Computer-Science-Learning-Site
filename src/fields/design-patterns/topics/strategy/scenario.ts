import { createRecorder, type Timeline } from "@/visualization";
import { diagramFrame, type DiagramFrame } from "../../domain/diagram-frame";
import type { PatternProfile } from "../../domain/pattern";

export const profile: PatternProfile = {
  intent: "Swap how an object makes a decision, even while it runs, without touching the object itself.",
  problem:
    "A Player picks moves with a growing pile of if and else: if it is the random kind, roll dice; if it is the stubborn kind, throw rock. Every new way of playing means editing Player again, and the way it plays cannot change mid-game.",
  solution:
    "Put each way of choosing in its own small class behind one interface. The Player holds one and just asks it. Hand it a different one whenever you like.",
  participants: [
    { name: "Player", role: "The context. It has a job to do (play a round) and holds one Strategy. It contains no if or switch on how to choose." },
    { name: "Strategy", role: "The interface. One small promise: choose(opponentHistory) returns a move." },
    { name: "RandomStrategy, StubbornStrategy, CounterStrategy", role: "Concrete strategies. Each is one way of choosing, and any of them can stand in for another." },
    { name: "Game", role: "The client. It decides which strategy a Player gets, and can change it at any time." },
  ],
  useWhen: [
    "You have several ways to do the same job and want to pick between them at runtime.",
    "A long if/else or switch chooses between behaviors, and it keeps growing.",
    "You want to test each behavior on its own, or add a new one without editing the old code.",
  ],
  avoidWhen: [
    "There are two behaviors that will never change. A boolean or a plain function argument is enough.",
    "The behaviors need to reach deep into the context's private state. The interface gets wide and the pattern stops paying off.",
  ],
};

/**
 * Line numbers below refer to rps.ts, the file the lesson displays and runs. An array lists every
 * line to highlight (it is not a from-to range), hence `span`.
 * Layout: client on the left, then the context, the interface, and the strategies.
 */
const span = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const LINES = {
  player: span(30, 34),
  play: 40,
  delegate: 41,
  random: 13,
  swap: span(36, 38),
  counter: span(25, 26),
  interface: span(7, 9),
};

export function record(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "game", label: "Game", kind: "client", x: 11, y: 50, members: ["playRound()"] },
      { id: "player", label: "Player", kind: "class", x: 40, y: 50, members: ["strategy", "play(history)", "setStrategy(s)"] },
      { id: "iface", label: "Strategy", kind: "interface", x: 66, y: 50, members: ["choose(history)"] },
      { id: "random", label: "RandomStrategy", kind: "class", x: 90, y: 16 },
      { id: "stubborn", label: "StubbornStrategy", kind: "class", x: 90, y: 50 },
      { id: "counter", label: "CounterStrategy", kind: "class", x: 90, y: 84 },
    ],
    [
      { id: "game-player", from: "game", to: "player", kind: "uses" },
      { id: "player-iface", from: "player", to: "iface", kind: "uses" },
      { id: "random-iface", from: "random", to: "iface", kind: "implements" },
      { id: "stubborn-iface", from: "stubborn", to: "iface", kind: "implements" },
      { id: "counter-iface", from: "counter", to: "iface", kind: "implements" },
    ],
  );

  const dimOthers = (active: string) =>
    Object.fromEntries(
      ["random", "stubborn", "counter"].filter((id) => id !== active).flatMap((id) => [[id, "dim"], [`${id}-iface`, "dim"]]),
    ) as DiagramFrame["marks"];

  rec.step(frame, "A Player has to choose rock, paper or scissors. How it chooses should be easy to change.", LINES.player);

  frame.marks = { player: "focus" };
  frame.message = { edge: "game-player", label: "play([rock])" };
  rec.step(frame, "The Game asks the Player to play a round. It passes along what the rival played last: rock.", LINES.play);

  frame.marks = { player: "focus", "player-iface": "focus", iface: "focus" };
  frame.message = { edge: "player-iface", label: "choose([rock])" };
  rec.step(frame, "The Player does not decide. It asks its current Strategy, which is anything that can choose().", LINES.delegate);

  frame.marks = { random: "focus", "random-iface": "focus", iface: "focus", ...dimOthers("random") };
  frame.message = undefined;
  rec.step(frame, "Right now that Strategy is a RandomStrategy. It ignores the history and rolls the dice.", LINES.random);

  frame.marks = { random: "settled", "random-iface": "settled", "player-iface": "settled", ...dimOthers("random") };
  frame.message = { edge: "player-iface", label: "scissors", reverse: true };
  rec.step(frame, "It answers scissors.", LINES.random);

  frame.marks = { game: "settled", "game-player": "settled", ...dimOthers("random") };
  frame.message = { edge: "game-player", label: "scissors", reverse: true };
  rec.step(frame, "The Player hands scissors back to the Game. The Game never learned which strategy picked it.", LINES.delegate);

  frame.marks = { game: "focus", "game-player": "focus", player: "change", counter: "change", "counter-iface": "change", random: "dim", "random-iface": "dim", stubborn: "dim", "stubborn-iface": "dim" };
  frame.message = { edge: "game-player", label: "setStrategy()" };
  rec.step(frame, "Now the Game swaps the behavior while the game is running. That is one call to setStrategy().", LINES.swap);

  frame.marks = { player: "focus", "game-player": "focus", ...dimOthers("counter") };
  frame.message = { edge: "game-player", label: "play([rock])" };
  rec.step(frame, "Next round it is the same Player with the same code. Only the strategy behind it changed.", LINES.play);

  frame.marks = { counter: "settled", "counter-iface": "settled", "player-iface": "settled", ...dimOthers("counter") };
  frame.message = { edge: "player-iface", label: "paper", reverse: true };
  rec.step(frame, "CounterStrategy looks at the rival's last move, rock, and answers with the move that beats it: paper.", LINES.counter);

  frame.marks = { game: "settled", player: "settled", iface: "accent", counter: "accent" };
  frame.message = undefined;
  rec.step(frame, "A new way of playing is one new class. Player and Game do not change.", LINES.interface);

  return rec.done();
}
