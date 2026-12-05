import { Callout, CodeBlock, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { DiagramVisualizer } from "@cs/visualization";
import { PatternProfileCard } from "@cs/design-patterns-shared";
import source from "./checkout.ts?raw";
import { profile, record } from "./scenario";

const PROBLEM = `// checkout-page.ts
if (!inventory.reserve(sku, qty)) return showError("Out of stock");
const charge = payments.charge(card, cents);
const tracking = shipping.schedule(address, sku);
mailer.sendReceipt(email, tracking);

// mobile-api.ts: the same four calls again
// admin-tool.ts: the same four calls again, charging before reserving`;

const USAGE = `const checkout = new CheckoutFacade();

const receipt = checkout.placeOrder({
  sku: "mug-01", qty: 1, cents: 1200,
  card: "tok_visa", address: "1 Main St", email: "ana@example.com",
});

if (receipt.ok) showTracking(receipt.tracking);
else showError(receipt.reason);`;

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            At a restaurant you tell the waiter &ldquo;the soup, please&rdquo;. You do not walk into the kitchen, ask the cook
            to heat the stock, ask someone else for a bowl and carry it out yourself. The waiter knows who does what and in
            which order. You get the soup.
          </p>
          <p>
            Code grows kitchens too. Placing an order touches inventory, payments, shipping and email, and the steps must run
            in order. Without a front door, every caller does them all:
          </p>
        </Prose>
        <CodeBlock code={PROBLEM} lang="typescript" label="Without Facade" className="mt-4" />
        <Prose className="mt-4">
          <p>
            Three callers, three copies of the sequence, and one of them already has the steps in the wrong order. A{" "}
            <strong>Facade</strong> is the waiter: one class with one method that runs the steps for everyone.
          </p>
        </Prose>
        <KeyIdea className="mt-6">{profile.intent}</KeyIdea>
      </LessonSection>

      <LessonSection id="shape" step={2} title="The shape of it">
        <PatternProfileCard profile={profile} />
      </LessonSection>

      <LessonSection id="watch" step={3} title="Watch it work">
        <DiagramVisualizer label="Facade in a shop checkout, step by step" timeline={TIMELINE} code={{ source, lang: "typescript", label: "checkout.ts" }} />
      </LessonSection>

      <LessonSection id="use" step={4} title="Using it">
        <CodeBlock code={USAGE} lang="typescript" label="Usage" />
        <div className="mt-6 grid gap-4">
          <Callout kind="tip" title="You have already used this">
            jQuery&rsquo;s <code>$.ajax</code> over <code>XMLHttpRequest</code>, an SDK&rsquo;s <code>client.upload(file)</code>{" "}
            that hides chunking and retries, and the &ldquo;service&rdquo; class in a web app that a controller calls are all
            facades.
          </Callout>
          <Callout kind="note" title="Facade or Adapter?">
            An <strong>Adapter</strong> makes one class fit an interface you already have. A <strong>Facade</strong> invents a
            new, simpler interface over several classes.
          </Callout>
          <Callout kind="warn">
            A facade should only coordinate. If it starts holding the rules of payments or shipping itself, it becomes the
            one class everything depends on and nobody can change.
          </Callout>
        </div>
      </LessonSection>
    </>
  );
}
