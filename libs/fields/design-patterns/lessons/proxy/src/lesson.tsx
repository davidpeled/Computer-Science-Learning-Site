import { Callout, CodeBlock, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { DiagramVisualizer } from "@cs/visualization";
import { PatternProfileCard } from "@cs/design-patterns-shared";
import source from "./catalog.ts?raw";
import { profile, record } from "./scenario";

const PROBLEM = `// product-page.ts
const cached = pageCache.get(sku);
const price = cached ?? (await catalog.price(sku));
if (!cached) pageCache.set(sku, price);

// cart.ts: the same cache code again, with its own Map
// checkout.ts: forgot the cache, so every visit pays for every price`;

const USAGE = `const catalog: Catalog = new CachingCatalog(new RemoteCatalog());

// Every caller is handed the proxy, and never knows.
const productPage = new ProductPage(catalog);
const cart = new Cart(catalog);`;

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A busy manager has an assistant. Callers ring the same number either way, but the assistant answers the common
            questions directly, turns away people who should not get through, and only interrupts the manager when it really
            matters. To the caller it is still &ldquo;the office&rdquo;.
          </p>
          <p>
            In code, the manager is an object that is slow, costly or sensitive: a remote service, a huge image, an admin
            operation. Without a stand-in, every caller handles the cost on its own:
          </p>
        </Prose>
        <CodeBlock code={PROBLEM} lang="typescript" label="Without Proxy" className="mt-4" />
        <Prose className="mt-4">
          <p>
            A <strong>Proxy</strong> is the assistant: an object with the very same interface that stands in front of the
            real one and decides when to pass a call through.
          </p>
        </Prose>
        <KeyIdea className="mt-6">{profile.intent}</KeyIdea>
      </LessonSection>

      <LessonSection id="shape" step={2} title="The shape of it">
        <PatternProfileCard profile={profile} />
      </LessonSection>

      <LessonSection id="watch" step={3} title="Watch it work">
        <DiagramVisualizer label="A caching proxy in front of a remote catalog, step by step" timeline={TIMELINE} code={{ source, lang: "typescript", label: "catalog.ts" }} />
      </LessonSection>

      <LessonSection id="use" step={4} title="Using it">
        <CodeBlock code={USAGE} lang="typescript" label="Usage" />
        <div className="mt-6 grid gap-4">
          <Callout kind="tip" title="You have already used this">
            JavaScript&rsquo;s built-in <code>Proxy</code> object, an ORM&rsquo;s lazily loaded relation, a CDN in front of
            a web server, and a mock in a test are all proxies.
          </Callout>
          <Callout kind="note" title="Proxy or Decorator?">
            They are built the same way. A <strong>Decorator</strong> adds behavior that callers choose and stack. A{" "}
            <strong>Proxy</strong> controls access to one object, and is usually set up once, out of the callers&rsquo; sight.
          </Callout>
          <Callout kind="warn">
            A cache that never forgets serves old prices forever. A real caching proxy needs a rule for when an entry
            expires.
          </Callout>
        </div>
      </LessonSection>
    </>
  );
}
