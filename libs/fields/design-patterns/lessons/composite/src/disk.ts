/** Files and folders answer the same question, so callers never check which one they hold. */
export interface Entry {
  readonly name: string;
  size(): number;
}

/** A leaf: it knows its own size. */
export class FileEntry implements Entry {
  constructor(
    readonly name: string,
    private readonly kb: number,
  ) {}

  size(): number {
    return this.kb;
  }
}

/** A composite: it holds entries, and answers by asking each of them. */
export class FolderEntry implements Entry {
  private readonly children: Entry[] = [];

  constructor(readonly name: string) {}

  add(...entries: Entry[]): this {
    this.children.push(...entries);
    return this;
  }

  size(): number {
    let total = 0;
    for (const child of this.children) total += child.size();
    return total;
  }
}
