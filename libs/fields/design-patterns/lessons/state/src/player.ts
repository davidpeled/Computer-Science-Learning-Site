/** Every state answers the same buttons, each in its own way. */
export interface PlayerState {
  readonly name: string;
  press(player: Player): void; // the one play/pause button
  stop(player: Player): void;
}

/** The context: it holds the current state and passes every button press to it. */
export class Player {
  state: PlayerState = new Stopped();
  log: string[] = [];

  press() {
    this.state.press(this);
  }

  stop() {
    this.state.stop(this);
  }

  moveTo(state: PlayerState) {
    this.state = state;
  }
}

export class Stopped implements PlayerState {
  readonly name = "Stopped";

  press(player: Player) {
    player.log.push("play from the start");
    player.moveTo(new Playing());
  }

  stop(player: Player) {
    player.log.push("already stopped");
  }
}

export class Playing implements PlayerState {
  readonly name = "Playing";

  press(player: Player) {
    player.log.push("pause");
    player.moveTo(new Paused());
  }

  stop(player: Player) {
    player.log.push("stop and rewind");
    player.moveTo(new Stopped());
  }
}

export class Paused implements PlayerState {
  readonly name = "Paused";

  press(player: Player) {
    player.log.push("resume where it paused");
    player.moveTo(new Playing());
  }

  stop(player: Player) {
    player.log.push("rewind");
    player.moveTo(new Stopped());
  }
}
