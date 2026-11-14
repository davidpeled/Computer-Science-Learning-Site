import { Callout, CodeBlock, KeyIdea, LessonSection, Prose } from "@/design-system";
import { DiagramVisualizer } from "@/visualization";
import { PatternProfileCard } from "../../components/pattern-profile";
import { SearchWorkshop } from "./arena";
import source from "./search-query.ts?raw";
import { profile, record } from "./scenario";

const PROBLEM = `// Which argument is which? And what goes in the gaps?
const query = new SearchQuery("products", [
  { field: "price", op: "<", value: 50 },
  { field: "name", op: "LIKE", value: "%shoe%" },
], "price", "ASC", 50);`;

const USAGE = `const query = new SearchQueryBuilder("products")
  .where("price", "<", 50)
  .where("name", "LIKE", "%shoe%")
  .orderBy("price")
  .build();

// A recipe other code can reuse: the optional "director".
const cheapShoes = (b: SearchQueryBuilder) => b.where("price", "<", 50).where("name", "LIKE", "%shoe%");
const inStock = cheapShoes(new SearchQueryBuilder("products")).where("stock", ">", 0).build();`;

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();

/**
 * Lesson body for "Builder". The page header (title, summary, meta) and
 * prev/next navigation are rendered by the site around this component.
 * Loaded lazily, so heavy lesson code never weighs on other pages.
 */
export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Order a sandwich at a counter and you do not hand over one sentence with every choice in a fixed order. You
            say what you want piece by piece: bread, then cheese, then "no onions". The person only wraps it once you say
            you are done.
          </p>
          <p>
            A product search is the same. It always has a table, and then maybe filters, a sort order and a limit. Written
            as one constructor, every call looks like this:
          </p>
        </Prose>
        <CodeBlock code={PROBLEM} lang="typescript" label="Without a builder" className="mt-4" />
        <Prose className="mt-4">
          <p>
            The arguments have no names at the call site, skipped ones need placeholders, and adding a seventh option
            breaks every caller. The other easy fix, an empty object you fill with setters, lets someone use a query that
            is only half ready.
          </p>
          <p>
            The <strong>Builder</strong> pattern puts the putting-together in its own object. You tell it the details one
            call at a time, and only <code>build()</code> gives you the real thing.
          </p>
        </Prose>
        <KeyIdea className="mt-6">{profile.intent}</KeyIdea>
      </LessonSection>

      <LessonSection id="shape" step={2} title="The shape of it">
        <PatternProfileCard profile={profile} />
      </LessonSection>

      <LessonSection id="watch" step={3} title="Watch it work">
        <DiagramVisualizer
          label="Builder pattern in a product search, step by step"
          timeline={TIMELINE}
          code={{ source, lang: "typescript", label: "search-query.ts" }}
        />
      </LessonSection>

      <LessonSection id="try" step={4} title="Try it yourself">
        <Prose>
          <p>
            This is the real <code>SearchQueryBuilder</code> from above. Each switch adds one call. Leave things off and
            the defaults fill in. Pick a limit of <strong>0</strong> to see <code>build()</code> refuse instead of handing
            out a broken query.
          </p>
        </Prose>
        <div className="mt-6">
          <SearchWorkshop />
        </div>
      </LessonSection>

      <LessonSection id="use" step={5} title="Using it">
        <CodeBlock code={USAGE} lang="typescript" label="Usage" />
        <div className="mt-6 grid gap-4">
          <Callout kind="tip" title="You have already used this">
            Query builders such as Knex and Django's QuerySet, <code>StringBuilder</code> in Java, and{" "}
            <code>URLSearchParams</code>-style helpers all work this way.
          </Callout>
          <Callout kind="warn">
            Do not write a builder for an object with three fields. If your language has named and default arguments, or
            an object literal gives each field a name, that is plainer. A builder pays off when parts are optional, order
            should not matter, and the result must be valid.
          </Callout>
        </div>
      </LessonSection>
    </>
  );
}
