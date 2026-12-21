import { Callout, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { TreeVisualizer } from "@cs/visualization";
import { FactTable } from "@cs/compilation-shared";
import { DECL_SOURCE, EVAL_SOURCE } from "./source";
import { DECL_TREE, DECLARATION, EXPRESSION, recordDeclaration, recordEvaluation, RULES, TREE } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const EVAL = recordEvaluation();
const DECL = recordDeclaration();
const SDD = Object.entries(RULES).map(([production, rule]) => [production, rule]);

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A parser says whether a program is well formed. A compiler also needs to know what it means: the value of an
            expression, the type of a name, the code to generate. <strong>Syntax-directed translation</strong> gets that
            meaning from the grammar itself. Each grammar symbol carries <strong>attributes</strong> (a value, a type, a piece
            of code) and each production carries <strong>semantic rules</strong> that compute the attributes of its symbols
            from each other.
          </p>
          <p>
            The grammar and its rules together are a <strong>syntax-directed definition</strong> (SDD). Apply it to a parse
            tree and every node gets its attributes: an <strong>annotated parse tree</strong>.
          </p>
        </Prose>
        <FactTable className="mt-6" head={["Production", "Semantic rule"]} rows={SDD} />
        <KeyIdea className="mt-6">
          The meaning of a construct is computed from the meanings of its parts, by a rule attached to the production that
          builds it. Every later phase of the front end, type checking and code generation included, is written this way.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="synthesized" step={2} title="Synthesized attributes flow up">
        <Prose className="mb-6">
          <p>
            Evaluate <code>{EXPRESSION}</code> with the rules above. Each val is computed from the children of its node, so
            the tree fills from the leaves up:
          </p>
        </Prose>
        <TreeVisualizer label={`Annotating the parse tree of ${EXPRESSION}, bottom-up`} shape={TREE} timeline={EVAL} strip="Evaluated" code={{ source: EVAL_SOURCE, lang: "typescript", label: "eval.ts" }} />
        <Callout kind="note" className="mt-6">
          An SDD whose attributes are all synthesized is <strong>S-attributed</strong>. Its rules can run inside an{" "}
          <TextLink to="/compilation/lr-parsing">LR parser</TextLink>: at each reduction, the children's attributes are on the
          parser's stack, next to their states, and the head's attribute replaces them. Yacc's <code>$$ = $1 + $3</code> is
          exactly that.
        </Callout>
      </LessonSection>

      <LessonSection id="inherited" step={3} title="Inherited attributes flow down">
        <Prose className="mb-6">
          <p>
            Some meaning comes from the context, not from the parts. In <code>{DECLARATION}</code>, the names learn their type
            from the keyword to their left. The rules are D → T L with L.inh = T.type, and L → L₁ , id with L₁.inh = L.inh
            and addType(id, L.inh):
          </p>
        </Prose>
        <TreeVisualizer label={`Passing the type of ${DECLARATION} down to the names`} shape={DECL_TREE} timeline={DECL} strip="Declared" code={{ source: DECL_SOURCE, lang: "typescript", label: "declare.ts" }} />
        <Callout kind="note" className="mt-6">
          An SDD is <strong>L-attributed</strong> when every inherited attribute depends only on the parent and the siblings
          to its left. Then one depth-first, left-to-right walk computes everything, and so can a{" "}
          <TextLink to="/compilation/ll1-parsing">top-down parser</TextLink> as it goes: in recursive descent, an inherited
          attribute is an argument and a synthesized one a return value, which is how the code above is written.
        </Callout>
      </LessonSection>

      <LessonSection id="order" step={4} title="Evaluation order">
        <Prose>
          <p>
            In general, an attribute can be computed only after the attributes its rule reads. Those reads make a{" "}
            <strong>dependency graph</strong> over the tree, and any topological order of it is a correct order of
            evaluation. If the graph has a cycle, no order works, and the SDD is broken. S-attributed and L-attributed SDDs
            are the two classes that never have one and need no graph at all: postorder for the first, a left-to-right
            walk for the second.
          </p>
          <p>
            A <strong>translation scheme</strong> writes the rules as actions inside the productions, at the point where
            they run: E → E + T {"{ print('+') }"} prints the expression in postfix as it is parsed. That is how a one-pass
            compiler, and the course's final project, turns source into code while parsing.
          </p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          Every visitor that walks a syntax tree and returns a value (an evaluator, a pretty printer, a type checker) is an
          S-attributed SDD; every one that passes a context object down (the current scope, the expected type) adds inherited
          attributes. The{" "}
          <TextLink to="/design-patterns/visitor">visitor pattern</TextLink> is the usual way to write them.
        </Callout>
      </LessonSection>
    </>
  );
}
