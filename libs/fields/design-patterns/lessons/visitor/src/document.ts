// A document is a tree of different kinds of nodes.
// The Visitor pattern lets you add new operations on it without editing the nodes.

export interface Visitor<R> {
  visitParagraph(node: Paragraph): R;
  visitImage(node: Image): R;
  visitTable(node: Table): R;
}

export interface Node {
  accept<R>(visitor: Visitor<R>): R;
}

export class Paragraph implements Node {
  constructor(readonly text: string) {}
  accept<R>(visitor: Visitor<R>): R {
    return visitor.visitParagraph(this);
  }
}

export class Image implements Node {
  constructor(readonly src: string, readonly alt: string) {}
  accept<R>(visitor: Visitor<R>): R {
    return visitor.visitImage(this);
  }
}

export class Table implements Node {
  constructor(readonly rows: string[][]) {}
  accept<R>(visitor: Visitor<R>): R {
    return visitor.visitTable(this);
  }
}

// One operation = one visitor. The nodes above never change.
export class HtmlExporter implements Visitor<string> {
  visitParagraph(node: Paragraph) {
    return `<p>${node.text}</p>`;
  }
  visitImage(node: Image) {
    return `<img src="${node.src}" alt="${node.alt}">`;
  }
  visitTable(node: Table) {
    return `<table>${node.rows.length} rows</table>`;
  }
}

export class WordCounter implements Visitor<number> {
  visitParagraph(node: Paragraph) {
    return node.text.split(/\s+/).filter(Boolean).length;
  }
  visitImage(node: Image) {
    return node.alt.split(/\s+/).filter(Boolean).length;
  }
  visitTable(node: Table) {
    return node.rows.flat().join(" ").split(/\s+/).filter(Boolean).length;
  }
}
