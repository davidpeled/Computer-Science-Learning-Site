import { describe, expect, it } from "vitest";
import { childIds, nodeMap } from "@cs/data-structures-shared";
import { SOURCE } from "./source";
import { idOf, LOOKUPS, PREFIX, recordInsert, recordLookup, ROOT, SHAPE, WORDS } from "./timeline";

/** The same trie as the lesson's code, written out to check the timeline against. */
function reference() {
  type Node = { children: Map<string, Node>; isWord: boolean };
  const root: Node = { children: new Map(), isWord: false };
  for (const word of WORDS) {
    let node = root;
    for (const letter of word) {
      if (!node.children.has(letter)) node.children.set(letter, { children: new Map(), isWord: false });
      node = node.children.get(letter)!;
    }
    node.isWord = true;
  }
  const find = (prefix: string) => [...prefix].reduce<Node | undefined>((node, letter) => node?.children.get(letter), root);
  const words = (prefix: string) => {
    const out: string[] = [];
    const collect = (node: Node, sofar: string) => {
      if (node.isWord) out.push(sofar);
      for (const [letter, child] of node.children) collect(child, sofar + letter);
    };
    const start = find(prefix);
    if (start) collect(start, prefix);
    return out;
  };
  return { find, words };
}

describe("trie shape", () => {
  it("has one node per distinct prefix, children in the order they were added", () => {
    const prefixes = new Set(WORDS.flatMap((word) => Array.from({ length: word.length + 1 }, (_, i) => word.slice(0, i))));
    expect(SHAPE.nodes).toHaveLength(prefixes.size);
    expect(SHAPE.nodes[0]!.id).toBe(ROOT);
    expect(childIds(nodeMap(SHAPE).get(idOf("car"))!)).toEqual([idOf("cart"), idOf("care")]);
  });
});

describe("insert timeline", () => {
  const steps = recordInsert();

  it("reveals nodes and never hides them again, ending with every word marked", () => {
    for (let n = 1; n < steps.length; n++) {
      for (const id of steps[n]!.frame.hidden) expect(steps[n - 1]!.frame.hidden).toContain(id);
    }
    const last = steps.at(-1)!.frame;
    expect(last.hidden).toEqual([]);
    for (const word of WORDS) expect(last.badges[idOf(word)]).toBe(word);
  });

  it("reuses shared prefixes: cart makes one node, care one more", () => {
    expect(steps.find((step) => step.caption.startsWith('Insert "cart"'))!.caption).toContain("One new node: t");
    expect(steps.find((step) => step.caption.startsWith('Insert "do"'))!.caption).toContain("2 new nodes");
  });
});

describe("lookup timeline", () => {
  const steps = recordLookup();
  const text = steps.map((step) => step.caption).join("\n");
  const trie = reference();

  it("agrees with the code about each lookup", () => {
    expect(trie.find("car")?.isWord).toBe(true);
    expect(text).toContain('"car" is in the trie');
    expect(trie.find("ca")?.isWord).toBe(false);
    expect(text).toContain('"ca" is only the start of other words');
    expect(trie.find("cab")).toBeUndefined();
    expect(text).toMatch(/"cab": after c-a there is no b/);
    expect(LOOKUPS).toEqual(["car", "ca", "cab"]);
  });

  it("autocompletes the prefix in the same order the code collects", () => {
    expect(steps.at(-1)!.caption).toContain(trie.words(PREFIX).join(", "));
  });

  it("marks only nodes that are drawn", () => {
    for (const { frame } of steps) for (const id of Object.keys(frame.marks)) expect(frame.hidden).not.toContain(id);
  });
});

describe("both timelines", () => {
  it("point at real lines and keep badges short", () => {
    const count = SOURCE.split("\n").length;
    for (const step of [...recordInsert(), ...recordLookup()]) {
      const lines = [step.line ?? []].flat();
      expect(lines.length).toBeGreaterThan(0);
      for (const line of lines) expect(line).toBeLessThanOrEqual(count);
      for (const badge of Object.values(step.frame.badges)) expect(badge.length).toBeLessThanOrEqual(8);
    }
  });
});
