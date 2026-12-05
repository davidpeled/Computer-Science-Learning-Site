import { createRecorder, type Timeline, type VizMark } from "@cs/visualization";
import { defineTree, lineOf, nodeMap, subtreeIds, treeFrame, type TreeFrame, type TreeShape, type TreeSpec } from "@cs/data-structures-shared";
import { SOURCE } from "./source";

/** The words inserted in the lesson, in order. Children keep the order they were added in, as a Map does. */
export const WORDS = ["car", "cat", "cart", "care", "do", "dog"] as const;

/** The lookups the lesson plays: a word, a prefix that is not a word, and a word that is not there. */
export const LOOKUPS = ["car", "ca", "cab"] as const;

/** The prefix the autocomplete step completes. */
export const PREFIX = "ca";

/** A node's id is the prefix that leads to it; the root's is the empty prefix. */
export const idOf = (prefix: string) => `p:${prefix}`;
export const ROOT = idOf("");

/** The trie that inserting `words` builds, one node per distinct prefix. */
export function buildShape(words: readonly string[]): TreeShape {
  const children = new Map<string, string[]>([["", []]]);
  for (const word of words) {
    for (let i = 1; i <= word.length; i++) {
      const prefix = word.slice(0, i);
      if (!children.has(prefix)) {
        children.set(prefix, []);
        children.get(word.slice(0, i - 1))!.push(prefix);
      }
    }
  }
  const spec = (prefix: string): TreeSpec => ({
    id: idOf(prefix),
    label: prefix === "" ? "root" : prefix.at(-1)!,
    children: children.get(prefix)!.map(spec),
  });
  return defineTree("tree", spec(""));
}

export const SHAPE = buildShape(WORDS);

/** Line numbers in the lesson's SOURCE excerpt, looked up by text. */
export const LINES = {
  node: [lineOf(SOURCE, "children = new Map"), lineOf(SOURCE, "isWord = false")],
  insertLoop: [lineOf(SOURCE, "insert(word: string)"), lineOf(SOURCE, "for (const letter of word)")],
  create: lineOf(SOURCE, "if (!node.children.has(letter))"),
  step: lineOf(SOURCE, "node = node.children.get(letter)!"),
  mark: lineOf(SOURCE, "node.isWord = true"),
  findLoop: [lineOf(SOURCE, "for (const letter of prefix)"), lineOf(SOURCE, "node = node.children.get(letter);")],
  findMiss: lineOf(SOURCE, "if (!node) return undefined"),
  has: lineOf(SOURCE, "return this.find(word)?.isWord"),
  complete: [lineOf(SOURCE, "const start = this.find(prefix)"), lineOf(SOURCE, "collect(start, prefix)")],
  collect: [lineOf(SOURCE, "if (node.isWord) words.push"), lineOf(SOURCE, "for (const [letter, child]")],
} as const;

const prefixesOf = (word: string) => Array.from({ length: word.length + 1 }, (_, i) => word.slice(0, i));
const allIds = SHAPE.nodes.map((node) => node.id);

/** A frame of the trie holding `words`: the other nodes hidden, and each word written under the node it ends at. */
function frameFor(words: readonly string[], marks: Record<string, VizMark> = {}, visited: string[] = []): TreeFrame {
  const present = new Set([ROOT, ...words.flatMap(prefixesOf).map(idOf)]);
  return treeFrame({
    marks,
    hidden: allIds.filter((id) => !present.has(id)),
    badges: Object.fromEntries(words.map((word) => [idOf(word), word])),
    visited,
  });
}

/** Inserting WORDS one by one. Shared prefixes are reused; only new letters become new nodes. */
export function recordInsert(words: readonly string[] = WORDS): Timeline<TreeFrame> {
  const rec = createRecorder<TreeFrame>();
  const inserted: string[] = [];
  rec.step(
    frameFor([]),
    "An empty trie: just a root. Each node will stand for one letter, and the path from the root spells a prefix. A word under a node means a whole word ends there.",
    [...LINES.node],
  );
  for (const word of words) {
    const existing = new Set(["", ...inserted.flatMap(prefixesOf)]);
    const path = prefixesOf(word);
    const reused = path.filter((prefix) => prefix !== "" && existing.has(prefix));
    const created = path.filter((prefix) => !existing.has(prefix));
    inserted.push(word);
    const marks: Record<string, VizMark> = {};
    for (const prefix of path) marks[idOf(prefix)] = created.includes(prefix) ? "change" : "accent";
    const shared = reused.length ? `The path ${reused.at(-1)!.split("").join("-")} is already there, so it is reused.` : "Only the root is shared.";
    const made = created.length
      ? `${created.length === 1 ? "One new node" : `${created.length} new nodes`}: ${created.map((prefix) => prefix.at(-1)).join(", ")}.`
      : `No new nodes at all: every letter is already there, and ${word} just gets marked as a word.`;
    rec.step(frameFor(inserted, marks), `Insert "${word}". ${shared} ${made} The last node is marked as the end of "${word}".`, [
      ...LINES.insertLoop,
      ...(created.length ? [LINES.create] : []),
      LINES.step,
      LINES.mark,
    ]);
  }
  rec.step(
    frameFor(inserted),
    `${inserted.length} words, ${inserted.reduce((sum, word) => sum + word.length, 0)} letters, but only ${SHAPE.nodes.length - 1} letter nodes: words that start the same share their start. "car", "cart" and "care" are one path that branches at the end.`,
    [lineOf(SOURCE, "class Trie")],
  );
  return rec.done();
}

/** Looking up each of LOOKUPS letter by letter, then listing every word that starts with PREFIX. Strip: the path. */
export function recordLookup(): Timeline<TreeFrame> {
  const rec = createRecorder<TreeFrame>();
  const nodes = nodeMap(SHAPE);
  const words = [...WORDS];
  const isWord = (prefix: string) => (words as string[]).includes(prefix);
  rec.step(frameFor(words), "The finished trie. Looking something up means following its letters down from the root, one node per letter.", [lineOf(SOURCE, "private find")]);

  for (const query of LOOKUPS) {
    let path = [ROOT];
    for (let i = 1; i <= query.length; i++) {
      const prefix = query.slice(0, i);
      const id = idOf(prefix);
      const parent = idOf(query.slice(0, i - 1));
      const exists = nodes.get(parent)!.children.includes(id);
      if (!exists) {
        const marks = Object.fromEntries(path.map((p) => [p, "accent" as VizMark]));
        marks[path.at(-1)!] = "focus";
        rec.step(
          frameFor(words, marks, path.slice(1)),
          `"${query}": after ${query.slice(0, i - 1).split("").join("-")} there is no ${query[i - 1]}. The walk stops after ${i} letters: no word in the trie starts with "${prefix}".`,
          [...LINES.findLoop, LINES.findMiss],
        );
        break;
      }
      path = [...path, id];
      const marks = Object.fromEntries(path.map((p) => [p, "accent" as VizMark]));
      const last = i === query.length;
      marks[id] = last ? (isWord(prefix) ? "settled" : "focus") : "focus";
      const end = !last
        ? `Follow ${query[i - 1]}.`
        : isWord(prefix)
          ? `Follow ${query[i - 1]}. All letters found, and this node is marked as a word: "${query}" is in the trie.`
          : `Follow ${query[i - 1]}. All letters found, but no word ends here: "${query}" is only the start of other words.`;
      rec.step(frameFor(words, marks, path.slice(1)), i === 1 ? `Look up "${query}". ${end}` : end, last ? [...LINES.findLoop, LINES.has] : [...LINES.findLoop]);
    }
  }

  const start = idOf(PREFIX);
  const below = subtreeIds(SHAPE, start);
  const found = below.filter((id) => words.some((word) => idOf(word) === id)).map((id) => id.slice(2));
  const marks: Record<string, VizMark> = Object.fromEntries(below.map((id) => [id, "settled" as VizMark]));
  for (const prefix of prefixesOf(PREFIX).slice(0, -1)) marks[idOf(prefix)] = "accent";
  marks[start] = "focus";
  rec.step(
    frameFor(words, marks, prefixesOf(PREFIX).slice(1).map(idOf)),
    `Autocomplete "${PREFIX}": walk down to its node, then collect every word in the subtree below it: ${found.join(", ")}. The ${words.length - found.length} other words were never looked at.`,
    [...LINES.complete, ...LINES.collect],
  );
  return rec.done();
}
