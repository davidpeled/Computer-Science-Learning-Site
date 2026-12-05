/** The code shown beside the visualizations. The timelines find their lines by text (see `lineOf`). */
export const SOURCE = `class TrieNode {
  children = new Map<string, TrieNode>();
  isWord = false;
}

class Trie {
  root = new TrieNode();

  insert(word: string) {
    let node = this.root;
    for (const letter of word) {
      if (!node.children.has(letter)) node.children.set(letter, new TrieNode());
      node = node.children.get(letter)!;
    }
    node.isWord = true;
  }

  private find(prefix: string): TrieNode | undefined {
    let node: TrieNode | undefined = this.root;
    for (const letter of prefix) {
      node = node.children.get(letter);
      if (!node) return undefined;
    }
    return node;
  }

  has(word: string) {
    return this.find(word)?.isWord ?? false;
  }

  wordsStartingWith(prefix: string): string[] {
    const start = this.find(prefix);
    if (!start) return [];
    const words: string[] = [];
    const collect = (node: TrieNode, sofar: string) => {
      if (node.isWord) words.push(sofar);
      for (const [letter, child] of node.children) collect(child, sofar + letter);
    };
    collect(start, prefix);
    return words;
  }
}`;
