/** Lets a fixed number of callers in at a time. The others wait in line. */
export class Semaphore {
  private free: number;
  private line: (() => void)[] = [];

  constructor(permits: number) {
    this.free = permits;
  }

  async acquire() {
    if (this.free > 0) {
      this.free -= 1;
      return;
    }
    await new Promise<void>((letIn) => this.line.push(letIn));
  }

  release() {
    const next = this.line.shift();
    if (next) next(); // pass the permit on
    else this.free += 1;
  }

  async run<T>(job: () => Promise<T>): Promise<T> {
    await this.acquire();
    try {
      return await job();
    } finally {
      this.release();
    }
  }
}
