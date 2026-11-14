import { Callout, CodeBlock, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { DiagramVisualizer } from "@cs/visualization";
import source from "./product-card.ts?raw";
import { record } from "./scenario";

const USAGE = `const html = ProductList({
  products: [
    { name: "Book", price: 20, inStock: true },
    { name: "Lamp", price: 35, inStock: false },   // its BuyButton renders disabled
  ],
});

// The cart reuses the same piece:
const row = \`\${item.name} \${PriceTag({ amount: item.total })}\`;`;

const TIMELINE = record();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A kitchen is not built as one giant machine. It has a knife, a pan and an oven, and a recipe combines them. You
            can swap the pan without touching the oven, and the same knife works for every recipe.
          </p>
          <p>
            <strong>Componentization</strong> splits a screen the same way. Each component does <strong>one job</strong>, gets
            what it needs as <strong>props</strong>, and bigger components are built by <strong>composing</strong> smaller
            ones. A page becomes a tree: the page holds a list, the list holds cards, a card holds a price and a button.
          </p>
        </Prose>
        <KeyIdea className="mt-6">Give each piece one job, pass data down as props, and build big things by composing small ones.</KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it work">
        <DiagramVisualizer label="A big page split into small components, step by step" timeline={TIMELINE} code={{ source, lang: "typescript", label: "product-card.ts" }} />
      </LessonSection>

      <LessonSection id="use" step={3} title="Using it">
        <CodeBlock code={USAGE} lang="typescript" label="Usage" />
        <div className="mt-6 grid gap-4">
          <Callout kind="tip" title="How to find the right cut">
            Split where a part has its own reason to change (how a price looks), where it repeats (a card per product) or
            where you can name it in a few words. If the name needs &quot;and&quot;, it is probably two components.
          </Callout>
          <Callout kind="warn" title="This code is a model">
            The example builds HTML by joining strings, so a product name containing <code>&lt;script&gt;</code> would be
            inserted as markup. Real frameworks such as React escape values for you. Never copy string-built markup into a
            real app without escaping it.
          </Callout>
          <Callout kind="warn">
            Do not split just to make files small. A component used once, with props that mirror its parent, only adds
            indirection. Wait until a piece is reused or has a clear job of its own.
          </Callout>
        </div>
      </LessonSection>
    </>
  );
}
