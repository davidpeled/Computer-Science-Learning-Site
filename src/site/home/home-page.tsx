import { Link } from "react-router";
import { CodeFrame, Container, FieldScope, Heading, Text, buttonStyles, ease, motion, useReducedMotion } from "@/design-system";
import type { Catalog, Field } from "@/kernel";
import { PauseToggle, Stage, StepCaption, VisualizerRoot, VizLegend } from "@/visualization";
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
    <section className="relative overflow-hidden">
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
    <section className="border-t border-line bg-surface-sunken py-16 sm:py-20">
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
              <pre className="font-mono text-ink">
                <code>
                  {code.split("\n").map((line) => (
                    <span key={line} className="line">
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
