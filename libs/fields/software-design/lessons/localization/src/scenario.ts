import { lineRange, createRecorder, diagramFrame, type DiagramFrame, type Timeline } from "@cs/visualization";

/** Line numbers refer to translate.ts, the file the lesson displays and runs. */
const LINES = {
  catalogs: lineRange(4, 7),
  en: lineRange(5, 5),
  ja: lineRange(6, 6),
  t: lineRange(16, 16),
  plural: lineRange(17, 20),
  date: lineRange(15, 15),
};

export function record(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "badge", label: "CartBadge", kind: "client", x: 12, y: 50, members: ["greets the user", "shows the item count", "shows the date"] },
      { id: "translator", label: "Translator", kind: "class", x: 46, y: 50, members: ["t(key)", "plural(key, n)", "date(value)"] },
      { id: "en", label: "en catalog", kind: "object", x: 86, y: 22, members: ["greeting: Hello, {name}", "items.one / items.other"] },
      { id: "ja", label: "ja catalog", kind: "object", x: 86, y: 78, members: ["greeting: {name}さん、こんにちは", "items.other: カートに{count}点"] },
    ],
    [
      { id: "badge-translator", from: "badge", to: "translator", kind: "uses" },
      { id: "translator-en", from: "translator", to: "en", kind: "uses" },
      { id: "translator-ja", from: "translator", to: "ja", kind: "uses" },
    ],
  );

  frame.hidden = ["translator", "en", "ja"];
  frame.marks = { badge: "focus" };
  rec.step(frame, 'The badge has the English text written inside the code: "Hello, Dana" and `${n} items`. Another language would mean editing the component, and 1 would read "1 items".');

  frame.hidden = ["ja"];
  frame.marks = { badge: "focus", translator: "focus", "badge-translator": "focus" };
  frame.message = { edge: "badge-translator", label: 't("greeting", { name })' };
  rec.step(frame, "Instead the badge asks for a message by key, with the values to fill in. It does not say which language.", LINES.t);

  frame.marks = { translator: "focus", en: "focus", "translator-en": "focus" };
  frame.message = { edge: "translator-en", label: "greeting" };
  rec.step(frame, "The translator looks the key up in the catalog of the active language and fills in the name. English answers: Hello, Dana.", LINES.en);

  frame.hidden = ["en"];
  frame.marks = { translator: "change", ja: "focus", "translator-ja": "focus" };
  frame.message = { edge: "translator-ja", label: "greeting" };
  rec.step(frame, "The user switches to Japanese. The badge code is the same and asks the same key, and the Japanese catalog answers instead.", LINES.ja);

  frame.marks = { translator: "focus", ja: "settled", badge: "change", "badge-translator": "focus" };
  frame.message = { edge: "badge-translator", label: "ダナさん、こんにちは", reverse: true };
  rec.step(frame, "The name now comes first and the greeting after it. This is why the catalog holds whole sentences with a placeholder: the word order is the translator's choice, not the code's.", LINES.ja);

  frame.marks = { translator: "focus", ja: "focus", "translator-ja": "focus", badge: "settled" };
  frame.message = { edge: "translator-ja", label: "items, count: 3" };
  rec.step(frame, "Plurals differ by language. English has a form for one and a form for the rest. Japanese has a single form, so the translator asks the language's plural rules and gets the only one.", LINES.plural);

  frame.marks = { translator: "change", ja: "settled", badge: "change", "badge-translator": "focus" };
  frame.message = { edge: "badge-translator", label: "カートに3点", reverse: true };
  rec.step(frame, "Three items becomes カートに3点. Japanese counts things with a counter word, 点 here, and that wording lives in the catalog, not in the code.", LINES.plural);

  frame.marks = { translator: "focus", badge: "change", "badge-translator": "focus" };
  frame.message = { edge: "badge-translator", label: "2026年11月14日", reverse: true };
  rec.step(frame, "Dates follow the language too. The translator hands the date to Intl.DateTimeFormat with the locale, which writes November 14, 2026 as 2026年11月14日.", LINES.date);

  frame.hidden = [];
  frame.marks = { badge: "settled", translator: "settled", en: "accent", ja: "accent" };
  frame.message = undefined;
  rec.step(frame, "The component never changed. A new language is a new catalog, so translators can add one without touching the code.", LINES.catalogs);

  return rec.done();
}
