/**
 * Boolean conditions with && and ||, translated into jumps by backpatching: each jump whose target is not known yet
 * is emitted with a hole and put on a list; when the target is known, every jump on the list gets it.
 */
export type Bool =
  | { id: string; kind: "rel"; left: string; op: string; right: string }
  | { id: string; kind: "or" | "and"; left: Bool; right: Bool };

export interface Lists {
  t: number[];
  f: number[];
}

/** One thing the translation did, for the lesson to record. */
export type Event =
  | { kind: "emit"; at: number; node: string }
  | { kind: "lists"; node: string; lists: Lists }
  | { kind: "patch"; targets: number[]; to: number; node: string; why: "or" | "and" | "then" | "next" };

export const FIRST = 100;

/** The textbook's example 6.24: if (x < 100 || x > 200 && x != y) x = 0; && binds tighter than ||. */
export const CONDITION: Bool = {
  id: "or",
  kind: "or",
  left: { id: "r1", kind: "rel", left: "x", op: "<", right: "100" },
  right: {
    id: "and",
    kind: "and",
    left: { id: "r2", kind: "rel", left: "x", op: ">", right: "200" },
    right: { id: "r3", kind: "rel", left: "x", op: "!=", right: "y" },
  },
};
export const BODY = "x = 0";

export function showBool(b: Bool): string {
  return b.kind === "rel" ? `${b.left} ${b.op} ${b.right}` : `${showBool(b.left)} ${b.kind === "or" ? "||" : "&&"} ${showBool(b.right)}`;
}

/** Translates `if (condition) body;`, reporting every emit, list and patch. Instructions are numbered from 100. */
export function translateIf(condition: Bool, body: string, onEvent: (event: Event) => void = () => {}) {
  const code: string[] = [];
  const emit = (text: string, node: string) => {
    code.push(text);
    onEvent({ kind: "emit", at: FIRST + code.length - 1, node });
    return FIRST + code.length - 1;
  };
  const backpatch = (list: number[], to: number, node: string, why: "or" | "and" | "then" | "next") => {
    for (const at of list) code[at - FIRST] = code[at - FIRST]!.replace("goto _", `goto ${to}`);
    onEvent({ kind: "patch", targets: [...list], to, node, why });
  };
  const cond = (b: Bool): Lists => {
    let lists: Lists;
    if (b.kind === "rel") {
      const t = [emit(`if ${b.left} ${b.op} ${b.right} goto _`, b.id)];
      const f = [emit("goto _", b.id)];
      lists = { t, f };
    } else {
      const left = cond(b.left);
      const m = FIRST + code.length;
      const right = cond(b.right);
      if (b.kind === "or") {
        backpatch(left.f, m, b.id, "or");
        lists = { t: [...left.t, ...right.t], f: right.f };
      } else {
        backpatch(left.t, m, b.id, "and");
        lists = { t: right.t, f: [...left.f, ...right.f] };
      }
    }
    onEvent({ kind: "lists", node: b.id, lists });
    return lists;
  };
  const lists = cond(condition);
  backpatch(lists.t, FIRST + code.length, "if", "then");
  emit(body, "body");
  backpatch(lists.f, FIRST + code.length, "if", "next");
  return code;
}
