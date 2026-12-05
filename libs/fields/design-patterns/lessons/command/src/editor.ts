/** Every action the editor can take is an object that knows how to do itself and undo itself. */
export interface Command {
  execute(): void;
  undo(): void;
}

/** The receiver: the thing commands change. It knows nothing about commands or undo. */
export class TextDocument {
  text = "";

  insert(at: number, text: string) {
    this.text = this.text.slice(0, at) + text + this.text.slice(at);
  }

  remove(at: number, length: number): string {
    const removed = this.text.slice(at, at + length);
    this.text = this.text.slice(0, at) + this.text.slice(at + length);
    return removed;
  }
}

export class InsertText implements Command {
  constructor(private doc: TextDocument, private at: number, private text: string) {}

  execute() {
    this.doc.insert(this.at, this.text);
  }

  undo() {
    this.doc.remove(this.at, this.text.length);
  }
}

export class DeleteText implements Command {
  private removed = "";

  constructor(private doc: TextDocument, private at: number, private length: number) {}

  execute() {
    this.removed = this.doc.remove(this.at, this.length);
  }

  undo() {
    this.doc.insert(this.at, this.removed);
  }
}

/** The invoker: it runs commands and keeps them, so the last one can be undone. */
export class History {
  private done: Command[] = [];

  run(command: Command) {
    command.execute();
    this.done.push(command);
  }

  undo() {
    this.done.pop()?.undo();
  }

  get size() {
    return this.done.length;
  }
}
