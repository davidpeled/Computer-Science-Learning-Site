import { Clock } from "lucide-react";
import { Link } from "react-router";
import { Badge, Container, FieldScope, Heading, Text } from "@cs/design-system";
import type { Catalog, Field, Topic } from "@cs/kernel";
import { pageTitle } from "../config";
import { difficultyLabel } from "../topic/difficulty";

export function FieldPage({ catalog, field }: { catalog: Catalog; field: Field }) {
  const groups = catalog.groupedTopicsOf(field);

  if (!catalog.hasTopics(field)) return <ComingSoon field={field} />;

  return (
    <FieldScope hue={field.hue}>
      <title>{pageTitle(field.title)}</title>
      <header className="border-b border-line">
        <Container className="pt-16 pb-14 sm:pt-20">
          <div className="flex items-center gap-3">
            <span aria-hidden className="h-8 w-2 rounded-pill bg-accent" />
            <Heading as="h1" level="display">
              {field.title}
            </Heading>
          </div>
          <Text size="lg" className="mt-6 max-w-[58ch]">
            {field.description}
          </Text>
          {groups.length > 1 && (
            <nav aria-label="Categories" className="mt-8 flex flex-wrap gap-2">
              {groups.map(({ category }) => (
                <a
                  key={category.slug}
                  href={`#${category.slug}`}
                  className="rounded-pill bg-surface px-3.5 py-1.5 text-sm font-medium text-ink-soft shadow-sm transition-[color,transform] duration-150 ease-out active:scale-[0.97] hover-capable:hover:text-ink"
                >
                  {category.title}
                </a>
              ))}
            </nav>
          )}
        </Container>
      </header>

      <Container className="py-14">
        <div className="space-y-16">
          {groups.map(({ category, topics }) => (
            <section key={category.slug} id={category.slug} aria-labelledby={`${category.slug}-title`} className="scroll-mt-24">
              <Heading id={`${category.slug}-title`} level={2}>
                {category.title}
              </Heading>
              <Text className="mt-2">{category.summary}</Text>
              {topics.length > 0 ? (
                <ol className="mt-6 grid gap-3 md:grid-cols-2">
                  {topics.map((topic) => (
                    <li key={topic.slug}>
                      <TopicLink href={catalog.topicHref(field, topic)} topic={topic} />
                    </li>
                  ))}
                </ol>
              ) : (
                <EmptyCategory field={field} category={category.slug} />
              )}
            </section>
          ))}
        </div>
      </Container>
    </FieldScope>
  );
}

function TopicLink({ href, topic }: { href: string; topic: Topic }) {
  return (
    <Link
      to={href}
      className="group flex h-full flex-col rounded-panel bg-surface p-5 shadow-sm transition-[box-shadow,transform] duration-200 ease-out active:scale-[0.99] hover-capable:hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-4">
        <Heading as="h3" level={4} className="transition-colors duration-150 ease-out group-hover:text-accent-strong">
          {topic.title}
        </Heading>
        {topic.status === "draft" && <Badge tone="outline">Draft</Badge>}
      </div>
      <Text size="sm" className="mt-1.5 flex-1">
        {topic.summary}
      </Text>
      <div className="mt-4 flex items-center gap-3 text-xs text-ink-muted">
        <Badge tone="accent">{difficultyLabel[topic.difficulty]}</Badge>
        <span className="tabular inline-flex items-center gap-1">
          <Clock aria-hidden className="size-3.5" />
          {topic.minutes} min
        </span>
      </div>
    </Link>
  );
}

/** Readers see a calm note; authors (dev server) also see how to add the first lesson. */
function EmptyCategory({ field, category }: { field: Field; category: string }) {
  return (
    <div className="mt-6 rounded-panel border border-dashed border-line-strong px-5 py-6">
      <p className="text-sm text-ink-soft">Lessons for this part are being written. Check back soon.</p>
      {import.meta.env.DEV && (
        <p className="mt-2 text-xs text-ink-muted">
          Add the first one: <code className="font-mono text-ink">pnpm new:topic {field.slug} {category} my-topic "My topic"</code>
        </p>
      )}
    </div>
  );
}

/** Shown until a field has its first published lesson. Fields flip over on their own once one is added. */
function ComingSoon({ field }: { field: Field }) {
  return (
    <FieldScope hue={field.hue}>
      <title>{pageTitle(field.title)}</title>
      <Container className="py-24 sm:py-32">
        <div className="flex items-center gap-3">
          <span aria-hidden className="h-8 w-2 rounded-pill bg-accent" />
          <Heading as="h1" level="display">
            {field.title}
          </Heading>
        </div>
        <Text size="lg" className="mt-6">
          Coming soon
        </Text>
      </Container>
    </FieldScope>
  );
}
