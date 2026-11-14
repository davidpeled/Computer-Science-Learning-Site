import { Callout, CodeBlock, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { DiagramVisualizer } from "@cs/visualization";
import source from "./translate.ts?raw";
import { record } from "./scenario";

const USAGE = `const t = createTranslator("ja");

t.t("greeting", { name: "Dana" });   // "Danaさん、こんにちは"
t.plural("items", 3);                // "カートに3点"
t.date(new Date(2026, 10, 14));      // "2026年11月14日"`;

const TIMELINE = record();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A tourist guide book has the same map and the same facts in every language. Only the words change, and the
            publisher does not redraw the map for each translation.
          </p>
          <p>
            <strong>Localization</strong> works like that for an app. The code never contains user-facing sentences. It asks
            for a <strong>message by key</strong>, and a <strong>catalog</strong> for the active language answers. The same
            idea covers more than words: word order, plural forms, dates, numbers and currencies.
          </p>
        </Prose>
        <KeyIdea className="mt-6">Keep words out of the code: ask for a key, and let the language&apos;s catalog supply the text.</KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it work">
        <DiagramVisualizer label="A cart badge asking for messages in English and Japanese, step by step" timeline={TIMELINE} code={{ source, lang: "typescript", label: "translate.ts" }} />
      </LessonSection>

      <LessonSection id="use" step={3} title="Using it">
        <CodeBlock code={USAGE} lang="typescript" label="Usage" />
        <div className="mt-6 grid gap-4">
          <Callout kind="tip" title="Do not build sentences from pieces">
            Never join translated words like <code>t(&quot;you have&quot;) + count + t(&quot;items&quot;)</code>. Word order
            differs between languages. Give translators the whole sentence with placeholders, as in{" "}
            <code>Hello, {"{name}"}</code>.
          </Callout>
          <Callout kind="warn">
            Dates, numbers and currencies need the same care. Use the browser&apos;s <code>Intl</code> formatters with the
            active locale instead of formatting by hand, and leave room in layouts: the same
            sentence can be much shorter or longer in another language.
          </Callout>
        </div>
      </LessonSection>
    </>
  );
}
