import { createRecorder, diagramFrame, type DiagramFrame, type DiagramNode, type Timeline, type VizMark } from "@cs/visualization";
import { lineOf, type PatternProfile } from "@cs/design-patterns-shared";
import source from "./player.ts?raw";

export const profile: PatternProfile = {
  intent: "Let an object behave differently in each situation it can be in, by giving every situation its own class and swapping between them.",
  problem:
    "A music player's play button means play when stopped, pause when playing, and resume when paused. Written with flags, every method becomes a switch on the status, every new status means editing all of them, and it is easy to miss a case, like resuming from the start.",
  solution:
    "Make each status a class with the same methods: Stopped, Playing, Paused. The player holds one of them and passes every button press to it. Each state does what makes sense for it and tells the player which state comes next.",
  participants: [
    { name: "State (PlayerState)", role: "The interface: one method per event the object reacts to." },
    { name: "Concrete states (Stopped, Playing, Paused)", role: "Each handles every event its own way, and decides the next state." },
    { name: "Context (Player)", role: "Holds the current state, passes events to it, and lets a state replace itself." },
  ],
  useWhen: [
    "An object's behavior depends on its status, and the same switch on that status appears in several methods.",
    "There are clear transitions: in this state, this event leads to that state.",
    "New states are likely, and you want to add one without editing the others.",
  ],
  avoidWhen: [
    "There are only two states and one method. An if is clearer.",
    "The transitions are the interesting part and should be visible in one place. A transition table or a state-machine library may read better.",
  ],
  related: ["strategy", "command"],
};

const LINES = {
  iface: [lineOf(source, "export interface PlayerState"), lineOf(source, "press(player: Player): void;"), lineOf(source, "stop(player: Player): void;")],
  context: [lineOf(source, "state: PlayerState = new Stopped()")],
  press: [lineOf(source, "press() {"), lineOf(source, "this.state.press(this);")],
  stop: [lineOf(source, "stop() {"), lineOf(source, "this.state.stop(this);")],
  moveTo: lineOf(source, "this.state = state;"),
  stoppedPress: [lineOf(source, 'player.log.push("play from the start")'), lineOf(source, "player.moveTo(new Playing())")],
  playingPress: [lineOf(source, 'player.log.push("pause")'), lineOf(source, "player.moveTo(new Paused())")],
  pausedPress: [lineOf(source, 'player.log.push("resume where it paused")'), lineOf(source, "player.moveTo(new Playing())", 2)],
  playingStop: [lineOf(source, 'player.log.push("stop and rewind")'), lineOf(source, "player.moveTo(new Stopped())")],
};

type StateId = "stopped" | "playing" | "paused";
const NAMES: Record<StateId, string> = { stopped: "Stopped", playing: "Playing", paused: "Paused" };

export function record(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "user", label: "User", kind: "client", x: 11, y: 50, members: ["press(), stop()"] },
      { id: "player", label: "Player", kind: "class", x: 42, y: 50, members: ["state: Stopped"] },
      { id: "stopped", label: "Stopped", kind: "class", x: 82, y: 14, members: ["press()", "stop()"] },
      { id: "playing", label: "Playing", kind: "class", x: 82, y: 50, members: ["press()", "stop()"] },
      { id: "paused", label: "Paused", kind: "class", x: 82, y: 86, members: ["press()", "stop()"] },
    ],
    [
      { id: "user-player", from: "user", to: "player", kind: "uses" },
      { id: "player-stopped", from: "player", to: "stopped", kind: "uses", label: "state" },
      { id: "player-playing", from: "player", to: "playing", kind: "uses", label: "state" },
      { id: "player-paused", from: "player", to: "paused", kind: "uses", label: "state" },
    ],
  );
  const player = frame.nodes.find((n) => n.id === "player") as DiagramNode;
  let current: StateId = "stopped";

  /** Marks with the current state and its edge in the accent color, every other state dimmed. */
  const around = (extra: Record<string, VizMark> = {}): Record<string, VizMark> => {
    const marks: Record<string, VizMark> = {};
    for (const id of Object.keys(NAMES) as StateId[]) {
      marks[id] = id === current ? "accent" : "dim";
      marks[`player-${id}`] = id === current ? "accent" : "dim";
    }
    return { ...marks, ...extra };
  };

  const event = (button: "press" | "stop", next: StateId, says: string, lines: number[]) => {
    const from = current;
    frame.marks = around({ user: "focus", "user-player": "focus", player: "focus" });
    frame.message = { edge: "user-player", label: `${button}()` };
    rec.step(frame, `The user presses ${button === "press" ? "the play/pause button" : "stop"}. The player does not check what it is doing: it passes the press to its current state, ${NAMES[from]}.`, button === "press" ? LINES.press : LINES.stop);

    frame.marks = around({ [from]: "change", [`player-${from}`]: "focus", player: "focus" });
    frame.message = { edge: `player-${from}`, label: `${button}(player)` };
    current = next;
    player.members = [`state: ${NAMES[next]}`];
    rec.step(frame, `${NAMES[from]} knows what ${button === "press" ? "the button" : "stop"} means right now: ${says}. Then it moves the player to ${NAMES[next]}.`, [...lines, LINES.moveTo]);
  };

  frame.marks = around({ player: "focus" });
  rec.step(frame, "The player is in one state at a time, and each state is its own class with the same two buttons. Right now it is Stopped.", [...LINES.iface, ...LINES.context]);

  event("press", "playing", "play from the start", LINES.stoppedPress);
  event("press", "paused", "pause", LINES.playingPress);
  event("press", "playing", "resume where it paused, not from the start", LINES.pausedPress);
  event("stop", "stopped", "stop and rewind", LINES.playingStop);

  frame.marks = around({ player: "settled", user: "settled" });
  frame.message = undefined;
  rec.step(
    frame,
    "Back to Stopped. The same button did three different things, and Player has no if or switch on its status. Adding a Buffering state is one new class, plus the states that move into it.",
    LINES.iface,
  );

  return rec.done();
}
