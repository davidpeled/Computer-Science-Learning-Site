import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { Suspense, use } from "react";
import { Link, NavLink } from "react-router";
import { Badge, Container, FieldScope, Heading, Text, cn } from "@cs/design-system";
import type { Catalog, Field, LessonModule, Topic } from "@cs/kernel";
import { pageTitle } from "../config";
import { difficultyLabel } from "./difficulty";

/** One module promise per topic, so revisits render instantly and Suspense sees a stable promise. */
const lessonModules = new Map<string, Promise<LessonModule>>();
function loadLesson(key: string, topic: Topic) {
  let promise = lessonModules.get(key);
  if (!promise) {
    promise = topic.load();
    lessonModules.set(key, promise);
  }
  return promise;
}

function LessonBody({ lessonKey, topic }: { lessonKey: string; topic: Topic }) {
  const { default: Lesson } = use(loadLesson(lessonKey, topic));
  return <Lesson />;
}

export function TopicPage({ catalog, field, topic }: { catalog: Catalog; field: Field; topic: Topic }) {
  const category = field.categories.find((c) => c.slug === topic.category);
  const { prev, next } = catalog.neighbors(field, topic.slug);

  return (
    <FieldScope hue={field.hue}>
      <title>{pageTitle(topic.title, field.title)}</title>
      <Container className="grid gap-12 py-12 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-16">
        <FieldSidebar catalog={catalog} field={field} />

        <article className="min-w-0">
          <header className="border-b border-line pb-10">
            <nav aria-label="Breadcrumb" className="text-sm text-ink-muted">
              <Link to={catalog.fieldHref(field)} className="hover-capable:hover:text-ink">
                {field.title}
              </Link>
              {category && (
                <>
                  <span aria-hidden className="mx-2">/</span>
                  <Link to={`${catalog.fieldHref(field)}#${category.slug}`} className="hover-capable:hover:text-ink">
                    {category.title}
                  </Link>
                </>
              )}
            </nav>
            <Heading as="h1" level={1} className="mt-4">
              {topic.title}
            </Heading>
            <Text size="lg" className="mt-4">
              {topic.summary}
            </Text>
            <div className="mt-6 flex items-center gap-3 text-sm text-ink-muted">
              <Badge tone="accent">{difficultyLabel[topic.difficulty]}</Badge>
              <span className="tabular inline-flex items-center gap-1.5">
                <Clock aria-hidden className="size-4" />
                {topic.minutes} min
              </span>
              {topic.status === "draft" && <Badge tone="outline">Draft · visible in development only</Badge>}
            </div>
          </header>

          <div className="space-y-16 pt-12">
            <Suspense fallback={<LessonSkeleton />}>
              <LessonBody lessonKey={`${field.slug}/${topic.slug}`} topic={topic} />
            </Suspense>
          </div>

          <PrevNext catalog={catalog} field={field} prev={prev} next={next} />
        </article>
      </Container>
    </FieldScope>
  );
}

function FieldSidebar({ catalog, field }: { catalog: Catalog; field: Field }) {
  return (
    <aside className="hidden lg:block">
      <nav aria-label={`${field.title} lessons`} className="sticky top-[calc(var(--header-height)+2rem)] space-y-6">
        {catalog.groupedTopicsOf(field).map(({ category, topics }) =>
          topics.length === 0 ? null : (
            <div key={category.slug}>
              <p className="text-sm font-semibold text-ink">{category.title}</p>
              <ul className="mt-2 space-y-0.5 border-l border-line">
                {topics.map((topic) => (
                  <li key={topic.slug}>
                    <NavLink
                      to={catalog.topicHref(field, topic)}
                      className={({ isActive }) =>
                        cn(
                          "-ml-px block border-l py-1 pl-3.5 text-sm transition-colors duration-150 ease-out",
                          isActive
                            ? "border-accent font-medium text-accent-strong"
                            : "border-transparent text-ink-muted hover-capable:hover:text-ink",
                        )
                      }
                    >
                      {topic.title}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ),
        )}
      </nav>
    </aside>
  );
}

function PrevNext({ catalog, field, prev, next }: { catalog: Catalog; field: Field; prev?: Topic; next?: Topic }) {
  if (!prev && !next) return null;
  const card =
    "group flex flex-col gap-1 rounded-panel bg-surface p-5 shadow-sm transition-[box-shadow,transform] duration-200 ease-out active:scale-[0.99] hover-capable:hover:shadow-md";
  return (
    <nav aria-label="More lessons" className="mt-20 grid gap-3 border-t border-line pt-10 sm:grid-cols-2">
      {prev ? (
        <Link to={catalog.topicHref(field, prev)} className={card}>
          <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
            <ArrowLeft aria-hidden className="size-3.5" /> Previous
          </span>
          <span className="font-semibold text-ink group-hover:text-accent-strong">{prev.title}</span>
        </Link>
      ) : (
        <span />
      )}
      {next && (
        <Link to={catalog.topicHref(field, next)} className={cn(card, "sm:items-end sm:text-right")}>
          <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
            Next <ArrowRight aria-hidden className="size-3.5" />
          </span>
          <span className="font-semibold text-ink group-hover:text-accent-strong">{next.title}</span>
        </Link>
      )}
    </nav>
  );
}

/** Same shape as a lesson section, so nothing jumps when the lesson arrives. */
function LessonSkeleton() {
  return (
    <div aria-hidden className="animate-pulse space-y-4 motion-reduce:animate-none">
      <div className="h-6 w-40 rounded-control bg-surface-sunken" />
      <div className="h-4 max-w-(--measure) rounded-control bg-surface-sunken" />
      <div className="h-4 max-w-md rounded-control bg-surface-sunken" />
      <div className="mt-8 h-72 rounded-stage bg-surface-sunken" />
    </div>
  );
}
