import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { TreeVisualizer } from "@cs/data-structures-shared";
import { SOURCE } from "./source";
import { PREFIX, recordInsert, recordLookup, SHAPE, WORDS } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const INSERT_TIMELINE = recordInsert();
const LOOKUP_TIMELINE = recordLookup();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Type &ldquo;ca&rdquo; into a search box and it suggests <em>car</em>, <em>cart</em>, <em>care</em> and{" "}
            <em>cat</em> before you finish. Checking every word in a dictionary on every keystroke would be far too slow. A
            paper dictionary already shows the trick: words that start the same sit together, so you go to the C section,
            then the CA pages, and everything left starts with &ldquo;ca&rdquo;.
          </p>
          <p>
            A <strong>trie</strong> (said &ldquo;try&rdquo;, from re<em>trie</em>val, also called a prefix tree) builds that
            into a tree. Each node is one letter, and the path from the root spells a prefix. Words that start the same share
            the same path for as long as their letters agree, and a node is marked when a whole word ends there.
          </p>
        </Prose>
        <KeyIdea className="mt-6">A path from the root spells a prefix, so every word with that prefix lives in one subtree.</KeyIdea>
      </LessonSection>

      <LessonSection id="insert" step={2} title="Building it">
        <Prose>
          <p>
            Insert {WORDS.map((word) => `“${word}”`).join(", ")}. Each word walks down from the root letter by letter, reusing
            the nodes that are already there (blue) and adding only the letters that are new (coral). The word under a node
            marks where a whole word ends.
          </p>
        </Prose>
        <div className="mt-6">
          <TreeVisualizer shape={SHAPE} label="Inserting six words into a trie, step by step" timeline={INSERT_TIMELINE} code={{ source: SOURCE, lang: "typescript" }} />
        </div>
      </LessonSection>

      <LessonSection id="lookup" step={3} title="Looking things up">
        <Prose>
          <p>
            A lookup follows the letters down. Three things can happen: every letter is found and the last node is marked
            (a word), every letter is found but the node is not marked (only a prefix), or a letter is missing and the walk
            stops early. Then autocomplete: walk down to &ldquo;{PREFIX}&rdquo; and collect every word below it. The strip
            spells the path.
          </p>
        </Prose>
        <div className="mt-6">
          <TreeVisualizer
            shape={SHAPE}
            strip="Path"
            label="Looking up words and a prefix in a trie, step by step"
            timeline={LOOKUP_TIMELINE}
            code={{ source: SOURCE, lang: "typescript" }}
          />
        </div>
      </LessonSection>

      <LessonSection id="cost" step={4} title="How fast is it?">
        <Prose>
          <p>
            Inserting or looking up a word of length k takes <strong>O(k)</strong> steps, one per letter, however many words
            the trie holds. A million words or ten, &ldquo;cart&rdquo; is four steps. Finding every word with a prefix is the
            prefix&rsquo;s length plus the size of the subtree below it, and the rest of the dictionary is never touched.
          </p>
          <p>
            The price is memory. Every node holds its own map of children, so a trie of short, unrelated words can use far
            more space than a plain list or a hash set. It earns that space back when many words share prefixes, and when you
            need prefix questions answered.
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="when" step={5} title="When to use it">
        <Prose>
          <ul>
            <li>
              <strong>Autocomplete and search suggestions.</strong> Walk to the prefix, list the subtree, often keeping a
              popularity count on each word node to rank them.
            </li>
            <li>
              <strong>Spell checking and word games.</strong> &ldquo;Is this a word?&rdquo; and &ldquo;can any word start
              like this?&rdquo; are both one walk, which lets a word-search solver give up on a dead end early.
            </li>
            <li>
              <strong>Routing.</strong> IP routers find the longest matching address prefix with a trie of bits, and web
              frameworks match URL paths segment by segment the same way.
            </li>
          </ul>
          <p>
            If you only ever ask &ldquo;is this exact word here?&rdquo;, a <strong>hash set</strong> is simpler and smaller.
            Reach for a trie when the questions are about prefixes.
          </p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          The <code>isWord</code> flag is easy to forget. Without it, &ldquo;ca&rdquo; would look like a word just because
          &ldquo;car&rdquo; passes through it.
        </Callout>
      </LessonSection>
    </>
  );
}
