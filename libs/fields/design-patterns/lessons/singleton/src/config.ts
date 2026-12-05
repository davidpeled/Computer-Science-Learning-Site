/** Settings the whole app reads. There must be exactly one copy. */
export class Config {
  private static instance: Config | undefined;
  /** How many were ever built. Only for the lesson: it should never pass 1. */
  static built = 0;

  private values = new Map<string, string>([["currency", "EUR"]]);

  // private: nobody outside can write `new Config()`
  private constructor() {
    Config.built++;
  }

  static get(): Config {
    if (!Config.instance) Config.instance = new Config();
    return Config.instance;
  }

  read(key: string) {
    return this.values.get(key);
  }

  set(key: string, value: string) {
    this.values.set(key, value);
  }

  /** Tests need this to start clean, which is part of the price of a singleton. */
  static resetForTests() {
    Config.instance = undefined;
    Config.built = 0;
  }
}
