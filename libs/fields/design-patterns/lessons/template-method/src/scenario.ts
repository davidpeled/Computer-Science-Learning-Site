import { createRecorder, diagramFrame, type DiagramFrame, type Timeline } from "@cs/visualization";
import { lineOf, type PatternProfile } from "@cs/design-patterns-shared";
import source from "./importer.ts?raw";

export const profile: PatternProfile = {
  intent: "Write an algorithm's steps once in a base class, and let subclasses fill in only the steps that differ.",
  problem:
    "Contacts can be uploaded as CSV or JSON. Each importer reads its format, checks every email, saves the good rows and reports the rest. Written twice, the two copies drift: the JSON one forgets to validate, the CSV one saves before checking. A third format means a third copy.",
  solution:
    "Put the whole flow in one method, run(), in an abstract Importer: parse, then validate, then save, then report. Parsing is an abstract step each subclass must write; validation is a hook with a default. CsvImporter and JsonImporter now contain only what is truly different: how to read their text.",
  participants: [
    { name: "Abstract class (Importer)", role: "Owns the template method, run(), which fixes the steps and their order, plus the steps that never change (saving, reporting)." },
    { name: "Abstract steps (parse)", role: "Steps the base class declares but cannot write. Every subclass must supply them." },
    { name: "Hooks (isValid)", role: "Steps with a default that subclasses may override when they need to." },
    { name: "Concrete classes (CsvImporter, JsonImporter)", role: "Fill in the required steps, and only those." },
  ],
  useWhen: [
    "Several classes run the same steps in the same order and differ only in one or two of them.",
    "You want to fix the order of a process (validate before save) so no variant can get it wrong.",
  ],
  avoidWhen: [
    "The variants differ in most steps. Then there is little left to share.",
    "You would rather combine behaviors at run time than pick a subclass. Strategy does that with objects instead of inheritance.",
  ],
  related: ["strategy", "factory-method"],
};

const LINES = {
  template: [lineOf(source, "export abstract class Importer"), lineOf(source, "run(text: string): ImportResult")],
  abstract: lineOf(source, "protected abstract parse(text: string): Row[]"),
  hook: [lineOf(source, "protected isValid(row: Row): boolean"), lineOf(source, "return /^[^@")],
  subclasses: [lineOf(source, "export class CsvImporter extends Importer"), lineOf(source, "export class JsonImporter extends Importer")],
  callParse: lineOf(source, "const rows = this.parse(text)"),
  csvParse: [lineOf(source, "protected parse(text: string): Row[] {", 1), lineOf(source, "const [, ...lines] = text.trim()")],
  jsonParse: [lineOf(source, "protected parse(text: string): Row[] {", 2), lineOf(source, "return JSON.parse(text) as Row[]")],
  validate: lineOf(source, "const good = rows.filter((row) => this.isValid(row))"),
  save: lineOf(source, "this.saved.push(...good)"),
  report: [lineOf(source, "const rejected = rows.filter"), lineOf(source, "return { imported: good.length, rejected }")],
};

/** The CSV file uploaded in the walkthrough. The test checks the real code gives the results the captions name. */
export const UPLOAD = "name,email\nAna,ana@example.com\nBo,bo-at-example.com\nCy,cy@example.com";

export function record(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "page", label: "Upload page", kind: "client", x: 11, y: 50, members: ["importer.run(text)"] },
      { id: "base", label: "Importer", kind: "class", x: 46, y: 24, members: ["run(text): fixed steps", "parse(): abstract", "isValid(): hook"] },
      { id: "csv", label: "CsvImporter", kind: "class", x: 84, y: 56, members: ["parse(text)"] },
      { id: "json", label: "JsonImporter", kind: "class", x: 60, y: 86, members: ["parse(text)"] },
    ],
    [
      { id: "page-base", from: "page", to: "base", kind: "uses" },
      { id: "csv-base", from: "csv", to: "base", kind: "implements" },
      { id: "json-base", from: "json", to: "base", kind: "implements" },
    ],
  );

  frame.marks = { base: "accent", csv: "dim", json: "dim", page: "dim" };
  rec.step(frame, "The base class Importer owns run(): parse, then validate, then save, then report. The order is written once and no subclass can change it.", LINES.template);

  frame.marks = { base: "settled", csv: "focus", json: "focus", "csv-base": "focus", "json-base": "focus" };
  rec.step(frame, "The subclasses only fill in the gap the base class cannot: how to read their format. parse() is abstract, so every subclass must write it.", [LINES.abstract, ...LINES.subclasses]);

  frame.marks = { page: "focus", "page-base": "focus", base: "focus" };
  frame.message = { edge: "page-base", label: "run(csvText)" };
  rec.step(frame, "A user uploads a CSV of three contacts. The page holds a CsvImporter, but run() is the base class's method.", LINES.template);

  frame.marks = { base: "focus", "csv-base": "focus", csv: "change" };
  frame.message = { edge: "csv-base", label: "parse(text)", reverse: true };
  rec.step(frame, "Step one: run() calls this.parse(). The base class does not know how; the object is a CsvImporter, so its parse() runs and splits the lines.", [LINES.callParse, ...LINES.csvParse]);

  frame.marks = { base: "focus", "csv-base": "settled", csv: "settled" };
  frame.message = { edge: "csv-base", label: "3 rows" };
  rec.step(frame, "Three rows come back to the base class. From here on, nothing is CSV-specific.", LINES.callParse);

  frame.marks = { base: "change", csv: "settled" };
  frame.message = undefined;
  rec.step(frame, "Step two: validate each row with the isValid() hook. CsvImporter did not override it, so the base class's email check runs: bo-at-example.com fails.", [LINES.validate, ...LINES.hook]);

  frame.marks = { base: "change", csv: "settled" };
  rec.step(frame, "Step three: save the two good rows. Saving lives only in the base class, so no importer can save before validating.", LINES.save);

  frame.marks = { page: "settled", "page-base": "settled", base: "settled", csv: "settled" };
  frame.message = { edge: "page-base", label: "2 imported, 1 rejected", reverse: true };
  rec.step(frame, "Step four: report. The page learns 2 contacts were imported and bo-at-example.com was rejected.", LINES.report);

  frame.marks = { page: "focus", "page-base": "focus", base: "settled", "json-base": "focus", json: "change" };
  frame.message = { edge: "json-base", label: "parse(text)", reverse: true };
  rec.step(frame, "A JSON upload runs the very same run(). The only code that differs is the one step JsonImporter supplies: JSON.parse.", [LINES.callParse, ...LINES.jsonParse]);

  frame.marks = { base: "accent", csv: "settled", json: "settled", "csv-base": "settled", "json-base": "settled" };
  frame.message = undefined;
  rec.step(
    frame,
    "Adding XML is one small class with one method. The base class calls the subclass, not the other way round: \"don't call us, we'll call you\".",
    LINES.abstract,
  );

  return rec.done();
}
