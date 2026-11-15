import { Link } from "react-router";
import { CodeFrame, Container, FieldScope, Heading, Text, buttonStyles, ease, motion, useReducedMotion } from "@cs/design-system";
import type { Catalog, Field } from "@cs/kernel";
import { PauseToggle, Stage, StepCaption, VisualizerRoot, VizLegend } from "@cs/visualization";
import { pageTitle, site } from "../config";
import { HeroBars } from "./hero-bars";
import { heroTimeline } from "./hero-timeline";

const HERO = heroTimeline();

export function HomePage({ catalog }: { catalog: Catalog }) {
  // Only fields that have lessons are worth a button. The order follows the registry.
  const featured = catalog.fields.filter((field) => catalog.hasTopics(field)).slice(0, 2);
  return (
    <>
      <title>{pageTitle()}</title>
      <Hero featured={featured} />
      <SkillsSection />
      <PrRecapSection />
    </>
  );
}

/**
 * The one orchestrated moment on the site. Lead: headline. Support: copy and
 * actions (overlap, 80ms steps). The visualization is already on stage — it
 * moves on its own, so it does not also get an entrance.
 */
function Hero({ featured }: { featured: Field[] }) {
  const [first, second] = featured;
  const reduce = useReducedMotion();
  const enter = (delay: number, rise: number) =>
    reduce
      ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.3 } }
      : {
          initial: { opacity: 0, y: rise },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.6, delay, ease: ease.out },
        };

  return (
    <section id="hero" className="relative scroll-mt-24 overflow-hidden">
      <Container className="grid items-center gap-12 pt-14 pb-20 sm:pt-20 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-16 lg:pt-24 lg:pb-28">
        <div>
          <motion.div {...enter(0, 14)}>
            <Heading as="h1" level="display" className="max-w-[13ch]">
              Watch computer science happen.
            </Heading>
          </motion.div>
          <motion.div {...enter(0.08, 10)}>
            <Text size="lg" className="mt-6 max-w-[46ch]">
              Short visual lessons that play each idea out one step at a time, with a plain explanation next to every
              move. Pause, rewind, and go at your own speed.
            </Text>
          </motion.div>
          {first && (
            <motion.div {...enter(0.14, 8)} className="mt-9 flex flex-wrap gap-3">
              <FieldScope hue={first.hue} className="contents">
                <Link to={`/${first.slug}`} className={buttonStyles({ intent: "accent", size: "lg" })}>
                  Start with {first.title.toLowerCase()}
                </Link>
              </FieldScope>
              {second && (
                <Link to={`/${second.slug}`} className={buttonStyles({ intent: "secondary", size: "lg" })}>
                  Explore {second.title.toLowerCase()}
                </Link>
              )}
            </motion.div>
          )}
        </div>

        {/* Decorative loop: it does not autoplay for reduced-motion readers, and anyone can pause it. */}
        <VisualizerRoot timeline={HERO} autoPlay loop label="Example: bars being put in order">
          <Stage className="min-h-0 p-5 shadow-lg sm:min-h-0 sm:p-7">
            <HeroBars className="h-56 sm:h-64" />
          </Stage>
          <StepCaption live={false} className="min-h-[1.6em] px-1 text-sm text-ink-soft" />
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
            <PauseToggle />
            <VizLegend />
          </div>
        </VisualizerRoot>
      </Container>
    </section>
  );
}

const installCommands = [
  {
    label: "Claude Code",
    code: `/plugin marketplace add ${site.repo}\n/plugin install cs-visualizers@cs-learning-site`,
  },
  {
    label: "GitHub Copilot CLI",
    code: `copilot plugin marketplace add ${site.repo}\ncopilot plugin install cs-visualizers@cs-learning-site`,
  },
];

/** Points developers at the skills: the lessons, applied to their own code. */
function SkillsSection() {
  return (
    <section id="skills" className="scroll-mt-24 border-t border-line bg-surface-sunken py-16 sm:py-20">
      <Container className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
        <div>
          <Heading as="h2" level={2}>
            Also a skill for your AI assistant.
          </Heading>
          <Text size="lg" className="mt-4 max-w-[48ch]">
            Every design pattern lesson here ships as a skill. Install it, then ask your assistant to “show me how the
            factory you added works”. You get one standalone page with the same step-by-step player, explaining your
            real classes and lines.
          </Text>
        </div>
        <div className="grid gap-4">
          {installCommands.map(({ label, code }) => (
            <CodeFrame key={label} label={label} code={code}>
              <pre className="overflow-x-visible font-mono text-ink">
                <code className="!min-w-0">
                  {code.split("\n").map((line) => (
                    <span key={line} className="line whitespace-pre-wrap break-all">
                      {line}
                    </span>
                  ))}
                </code>
              </pre>
            </CodeFrame>
          ))}
        </div>
      </Container>
    </section>
  );
}

const recapPrompts = ["recap this PR as a presentation", "make slides that explain my branch for the reviewers"];

const recapParts = [
  ["Summary and change map", "What the PR does and why, then a file-by-file map of what moved."],
  ["Flow through your code", "One real request traced from where it enters to where it leaves, with the PR's new parts marked inside the code that was already there."],
  ["A step-by-step player per pattern", "Each pattern the PR uses, such as a factory or an observer, gets the same player as the lessons, run on your real classes."],
  ["Review points", "What a reviewer should check, and what the deck left out."],
];

/** Points developers at the pr-recap skill: a whole PR, explained with the site's patterns. */
function PrRecapSection() {
  return (
    <section id="pr-recap" className="scroll-mt-24 border-t border-line py-16 sm:py-20">
      <Container className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
        <div>
          <Heading as="h2" level={2}>
            Recap a whole pull request.
          </Heading>
          <Text size="lg" className="mt-4 max-w-[48ch]">
            The same plugin includes a <code className="font-mono text-ink">pr-recap</code> skill. Point it at a PR or a
            branch and it builds one standalone slide deck. It spots the patterns in the change and reuses the lesson
            skills to visualize each one, so reviewers see how the PR fits the existing code, not just a diff.
          </Text>
          <ul className="mt-6 grid gap-2">
            {recapPrompts.map((prompt) => (
              <li key={prompt} className="font-mono text-sm text-ink">
                “{prompt}”
              </li>
            ))}
          </ul>
        </div>
        <ol className="grid gap-4">
          {recapParts.map(([title, body], i) => (
            <li key={title} className="flex gap-4">
              <span className="font-mono text-sm text-ink-soft">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <Text className="font-medium text-ink">{title}</Text>
                <Text size="sm" className="mt-1">
                  {body}
                </Text>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
