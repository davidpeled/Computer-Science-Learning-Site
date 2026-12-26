/** Lets one caller in at a time. The others wait in line. */
export class Mutex {
  private busy = false;
  private line: (() => void)[] = [];

  async acquire() {
    if (!this.busy) {
      this.busy = true;
      return;
    }
    await new Promise<void>((letIn) => this.line.push(letIn));
  }

  release() {
    const next = this.line.shift();
    if (next) next(); // hand it over: busy stays true
    else this.busy = false;
  }

  async run<T>(job: () => Promise<T>): Promise<T> {
    await this.acquire();
    try {
      return await job();
    } finally {
      this.release(); // also when the job fails
    }
  }
}
