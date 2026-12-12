/**
 * A pushdown automaton, as data: an NFA whose arrows may also pop the top of a stack and push symbols onto it.
 * `runPda` searches every way the machine can move and returns one accepting run, or the longest run that got
 * stuck, so a lesson can show either.
 */
export interface PdaRule {
  from: string;
  to: string;
  /** The input symbol read, or "" to read nothing (an ε-move). */
  read: string;
  /** The stack symbol popped from the top, or "" to pop nothing. */
  pop: string;
  /** The symbol pushed, or "" to push nothing. */
  push: string;
}

export interface Pda {
  states: string[];
  start: string;
  accept: string[];
  rules: PdaRule[];
}

/** Where the machine is: its state, how much input it has read, and its stack (bottom first). */
export interface PdaConfig {
  state: string;
  read: number;
  stack: string[];
}

export interface PdaRun {
  accepted: boolean;
  /** The configurations, the start first. */
  configs: PdaConfig[];
  /** The rule taken into each configuration after the first. */
  rules: PdaRule[];
}

const show = (symbol: string) => symbol || "ε";

/** How a rule is drawn on its arrow: "a,ε→A" (read, pop → push). */
export function ruleLabel(rule: PdaRule): string {
  return `${show(rule.read)},${show(rule.pop)}→${show(rule.push)}`;
}

/** The rules that can fire from a configuration on `input`. */
export function movesFrom(pda: Pda, config: PdaConfig, input: string[]): { rule: PdaRule; next: PdaConfig }[] {
  const top = config.stack.at(-1);
  return pda.rules
    .filter((r) => r.from === config.state && (r.read === "" || r.read === input[config.read]) && (r.pop === "" || r.pop === top))
    .map((rule) => {
      const stack = rule.pop ? config.stack.slice(0, -1) : [...config.stack];
      if (rule.push) stack.push(rule.push);
      return { rule, next: { state: rule.to, read: config.read + (rule.read ? 1 : 0), stack } };
    });
}

/**
 * Runs the PDA on `input` by trying every move (breadth first, so the shortest accepting run wins). Accepts when
 * the whole input is read in an accepting state. A stack taller than `maxStack` is not explored, which keeps a
 * machine with pushing ε-loops finite.
 */
export function runPda(pda: Pda, input: string[], maxStack = input.length + 2): PdaRun {
  interface Node { config: PdaConfig; parent?: Node; rule?: PdaRule }
  const key = (c: PdaConfig) => `${c.state}|${c.read}|${c.stack.join(" ")}`;
  const unwind = (node: Node, accepted: boolean): PdaRun => {
    const configs: PdaConfig[] = [];
    const rules: PdaRule[] = [];
    for (let at: Node | undefined = node; at; at = at.parent) {
      configs.unshift(at.config);
      if (at.rule) rules.unshift(at.rule);
    }
    return { accepted, configs, rules };
  };
  const first: Node = { config: { state: pda.start, read: 0, stack: [] } };
  const seen = new Set([key(first.config)]);
  const queue = [first];
  let furthest = first;
  for (let index = 0; index < queue.length; index++) {
    const node = queue[index]!;
    const { config } = node;
    if (config.read === input.length && pda.accept.includes(config.state)) return unwind(node, true);
    if (config.read > furthest.config.read || (config.read === furthest.config.read && depth(node) > depth(furthest))) furthest = node;
    for (const { rule, next } of movesFrom(pda, config, input)) {
      if (next.stack.length > maxStack || seen.has(key(next))) continue;
      seen.add(key(next));
      queue.push({ config: next, parent: node, rule });
    }
  }
  return unwind(furthest, false);

  function depth(node: Node): number {
    let d = 0;
    for (let at = node.parent; at; at = at.parent) d++;
    return d;
  }
}
