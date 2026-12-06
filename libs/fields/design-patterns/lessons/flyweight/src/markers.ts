/** The flyweight: the heavy part every marker of one kind has in common. Shared, so it must never change. */
export class MarkerStyle {
  constructor(
    readonly kind: string,
    readonly icon: string,
    readonly iconKb: number,
  ) {}

  draw(x: number, y: number): string {
    return `${this.icon} at ${x},${y}`;
  }
}

/** The factory: one MarkerStyle per kind, created the first time it is asked for and reused after that. */
export class StyleFactory {
  private readonly styles = new Map<string, MarkerStyle>();

  get(kind: string): MarkerStyle {
    let style = this.styles.get(kind);
    if (!style) {
      style = new MarkerStyle(kind, `icons/${kind}.png`, 40);
      this.styles.set(kind, style);
    }
    return style;
  }

  get size(): number {
    return this.styles.size;
  }
}

/** Each marker keeps only what is its own (where it is) and points at a shared style. */
export class Marker {
  constructor(
    readonly x: number,
    readonly y: number,
    readonly style: MarkerStyle,
  ) {}

  draw(): string {
    return this.style.draw(this.x, this.y);
  }
}
