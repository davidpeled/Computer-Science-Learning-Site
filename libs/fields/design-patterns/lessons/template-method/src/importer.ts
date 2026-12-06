export interface Row {
  name: string;
  email: string;
}

export interface ImportResult {
  imported: number;
  rejected: string[];
}

/** The base class owns the algorithm: its steps and their order. */
export abstract class Importer {
  readonly saved: Row[] = [];

  /** The template method. Subclasses never override it, only the steps it calls. */
  run(text: string): ImportResult {
    const rows = this.parse(text);
    const good = rows.filter((row) => this.isValid(row));
    this.saved.push(...good);
    const rejected = rows.filter((row) => !good.includes(row)).map((row) => row.email);
    return { imported: good.length, rejected };
  }

  /** A required step: every format must say how to read its text. */
  protected abstract parse(text: string): Row[];

  /** A hook: a sensible default that a subclass may override. */
  protected isValid(row: Row): boolean {
    return /^[^@\s]+@[^@\s]+$/.test(row.email);
  }
}

export class CsvImporter extends Importer {
  protected parse(text: string): Row[] {
    const [, ...lines] = text.trim().split("\n");
    return lines.map((line) => {
      const [name = "", email = ""] = line.split(",");
      return { name: name.trim(), email: email.trim() };
    });
  }
}

export class JsonImporter extends Importer {
  protected parse(text: string): Row[] {
    return JSON.parse(text) as Row[];
  }
}
