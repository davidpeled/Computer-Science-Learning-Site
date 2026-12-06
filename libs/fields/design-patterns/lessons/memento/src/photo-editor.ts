export interface PhotoState {
  brightness: number;
  filter: string;
}

/** The memento: a frozen copy of the editor's state at one moment. Others keep it; only the editor uses what is inside. */
export class Snapshot {
  constructor(
    readonly label: string,
    readonly state: Readonly<PhotoState>,
  ) {}
}

/** The originator: it alone knows how to capture and restore its own state. */
export class PhotoEditor {
  private state: PhotoState = { brightness: 0, filter: "none" };

  apply(change: Partial<PhotoState>) {
    this.state = { ...this.state, ...change };
  }

  get current(): PhotoState {
    return { ...this.state };
  }

  save(label: string): Snapshot {
    return new Snapshot(label, Object.freeze({ ...this.state }));
  }

  restore(snapshot: Snapshot) {
    this.state = { ...snapshot.state };
  }
}

/** The caretaker: keeps snapshots in order and hands them back, without ever looking inside. */
export class History {
  private readonly stack: Snapshot[] = [];

  push(snapshot: Snapshot) {
    this.stack.push(snapshot);
  }

  pop(): Snapshot | undefined {
    return this.stack.pop();
  }

  get size(): number {
    return this.stack.length;
  }
}
