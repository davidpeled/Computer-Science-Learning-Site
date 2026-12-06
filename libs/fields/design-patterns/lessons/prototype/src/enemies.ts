export interface Prototype<T> {
  clone(): T;
}

export class Enemy implements Prototype<Enemy> {
  constructor(
    public kind: string,
    public health: number,
    public position: { x: number; y: number },
    public loot: string[],
  ) {}

  clone(): Enemy {
    // A deep copy: the clone must not share position or loot with the original.
    return new Enemy(this.kind, this.health, { ...this.position }, [...this.loot]);
  }
}

/** A registry of ready-made prototypes, looked up by name. */
export class Spawner {
  private readonly prototypes = new Map<string, Enemy>();

  register(name: string, prototype: Enemy) {
    this.prototypes.set(name, prototype);
  }

  spawn(name: string, x: number, y: number): Enemy {
    const prototype = this.prototypes.get(name);
    if (!prototype) throw new Error(`No prototype named ${name}`);
    const enemy = prototype.clone();
    enemy.position = { x, y };
    return enemy;
  }
}
