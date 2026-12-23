import { TextLink, cn } from "@cs/design-system";

/** A page of the site this lesson points at. */
export interface LevelLink {
  to: string;
  label: string;
}

export interface Level {
  type: 0 | 1 | 2 | 3;
  name: string;
  /** The anchor of this level on this page, for links from the tables. */
  id: string;
  machine: string;
  grammar: string;
  memory: string;
  example: string;
  /** Where the site teaches this level: the field page's category, then its lessons in reading order. */
  where?: LevelLink;
  lessons: LevelLink[];
}

/**
 * The four levels, outermost first, with the lessons that teach each one. Every path here is checked by the
 * lesson's e2e test, which follows it and expects a real page.
 */
export const LEVELS: Level[] = [
  {
    type: 0,
    name: "Recursively enumerable",
    id: "level-0",
    machine: "Turing machine",
    grammar: "Unrestricted: α → β",
    memory: "A tape with no end",
    example: "Programs that halt on their input",
    where: { to: "/automata#turing-machines", label: "Turing machines and computability" },
    lessons: [
      { to: "/automata/turing-machine", label: "Turing machines" },
      { to: "/automata/decidable-languages", label: "Decidable and recognizable languages" },
      { to: "/automata/reductions", label: "Reductions" },
      { to: "/automata/rices-theorem", label: "Rice's theorem" },
      { to: "/complexity/halting-problem", label: "Halting problem" },
    ],
  },
  {
    type: 1,
    name: "Context-sensitive",
    id: "level-1",
    machine: "Linear-bounded automaton",
    grammar: "αAβ → αγβ: never shrinks",
    memory: "A tape as long as the input",
    example: "aⁿbⁿcⁿ",
    lessons: [
      { to: "#bounded", label: "A tape the size of the input (on this page)" },
      { to: "/automata/turing-machine", label: "Turing machines (a linear-bounded automaton is one kept on its input)" },
    ],
  },
  {
    type: 2,
    name: "Context-free",
    id: "level-2",
    machine: "Pushdown automaton",
    grammar: "A → γ",
    memory: "A stack",
    example: "aⁿbⁿ, balanced brackets",
    where: { to: "/automata#context-free", label: "Context-free languages" },
    lessons: [
      { to: "/automata/pushdown-automata", label: "Pushdown automata" },
      { to: "/automata/cyk-parsing", label: "Parsing with CYK" },
      { to: "/automata/abstract-syntax-tree", label: "Abstract syntax trees" },
      { to: "/automata/cfl-pumping-lemma", label: "The pumping lemma for context-free languages" },
    ],
  },
  {
    type: 3,
    name: "Regular",
    id: "level-3",
    machine: "Finite automaton (DFA, NFA), regular expression",
    grammar: "A → aB or A → a",
    memory: "A fixed number of states",
    example: "Strings ending in ab, valid integers",
    where: { to: "/automata#regular", label: "Regular languages" },
    lessons: [
      { to: "/automata/dfa", label: "Deterministic finite automata" },
      { to: "/automata/nfa", label: "Nondeterministic finite automata" },
      { to: "/automata/subset-construction", label: "NFA to DFA: the subset construction" },
      { to: "/automata/dfa-minimization", label: "DFA minimization" },
      { to: "/automata/product-construction", label: "The product construction" },
      { to: "/automata/thompson-construction", label: "Regex to NFA: Thompson's construction" },
      { to: "/automata/pumping-lemma", label: "The pumping lemma" },
    ],
  },
];

export const levelOf = (type: Level["type"]) => LEVELS.find((level) => level.type === type)!;

/** "Type 2: context-free", the way the tables and headings name a level. */
export const levelName = (level: Level) => `Type ${level.type}: ${level.name.toLowerCase()}`;

/** A link to a level's box on this page. */
export function LevelRef({ type }: { type: Level["type"] }) {
  const level = levelOf(type);
  return <TextLink to={`#${level.id}`}>{levelName(level)}</TextLink>;
}

/**
 * The hierarchy as nested boxes: each level sits inside the one above it, because every regular language is
 * context-free, every context-free language is context-sensitive, and so on. Each box lists where the site
 * teaches that level.
 */
export function LevelNest({ className }: { className?: string }) {
  const render = (index: number) => {
    const level = LEVELS[index];
    if (!level) return null;
    return (
      <section
        key={level.id}
        id={level.id}
        aria-labelledby={`${level.id}-title`}
        className={cn(
          "scroll-mt-24 rounded-panel border border-line p-4 sm:p-5",
          index % 2 === 0 ? "bg-surface" : "bg-surface-sunken",
          index > 0 && "mt-5",
        )}
      >
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="tabular text-sm font-semibold text-accent">Type {level.type}</span>
          <h3 id={`${level.id}-title`} className="text-base font-semibold text-ink">
            {level.name}
          </h3>
        </div>
        <dl className="mt-2 grid gap-x-4 gap-y-1 text-sm text-ink-soft sm:grid-cols-[auto_minmax(0,1fr)]">
          <dt className="text-ink-muted">Machine</dt>
          <dd>{level.machine}</dd>
          <dt className="text-ink-muted">Memory</dt>
          <dd>{level.memory}</dd>
          <dt className="text-ink-muted">Example</dt>
          <dd>{level.example}</dd>
        </dl>
        <nav aria-label={`Lessons on ${level.name.toLowerCase()} languages`} className="mt-3 text-sm">
          {level.where && (
            <p>
              <span className="text-ink-muted">On this site: </span>
              <TextLink to={level.where.to}>{level.where.label}</TextLink>
            </p>
          )}
          <ul className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1">
            {level.lessons.map((lesson) => (
              <li key={lesson.to}>
                <TextLink to={lesson.to}>{lesson.label}</TextLink>
              </li>
            ))}
          </ul>
        </nav>
        {render(index + 1)}
      </section>
    );
  };
  return <div className={className}>{render(0)}</div>;
}
