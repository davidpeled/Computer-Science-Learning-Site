import { useState, type ReactNode } from "react";
import { DiagramVisualizer } from "@cs/visualization";
import {
  Badge,
  Button,
  Callout,
  CodeBlock,
  Container,
  FieldScope,
  Heading,
  Kbd,
  KeyIdea,
  Prose,
  Segmented,
  Text,
  TextLink,
  Tooltip,
} from "@cs/design-system";
import { ArrayVisualizer } from "@cs/algorithms-shared";
import type { Field } from "@cs/kernel";
import { pageTitle } from "../config";
import { arrayDemo, diagramDemo } from "./demo-timelines";

const ARRAY_DEMO = arrayDemo();
const DIAGRAM_DEMO = diagramDemo();
const DEMO_CODE = `function demo(items: number[]) {
  const a = items[1], b = items[2];
  [items[1], items[2]] = [b, a];
  settle(items[0]);
  narrow(items, 2, 4);
}`;

const colors = [
  ["canvas", "Page background"],
  ["surface", "Raised content"],
  ["surface-sunken", "Wells, stages"],
  ["ink", "Primary text"],
  ["ink-soft", "Body text"],
  ["ink-muted", "Secondary text"],
  ["accent", "Field accent (from hue)"],
  ["accent-soft", "Accent wash"],
  ["viz-focus", "Looking at"],
  ["viz-change", "Changing"],
  ["viz-settled", "Done"],
  ["viz-idle", "Idle"],
] as const;

/** Literal class names so Tailwind generates them. */
const swatch: Record<(typeof colors)[number][0], string> = {
  canvas: "bg-canvas",
  surface: "bg-surface",
  "surface-sunken": "bg-surface-sunken",
  ink: "bg-ink",
  "ink-soft": "bg-ink-soft",
  "ink-muted": "bg-ink-muted",
  accent: "bg-accent",
  "accent-soft": "bg-accent-soft",
  "viz-focus": "bg-viz-focus",
  "viz-change": "bg-viz-change",
  "viz-settled": "bg-viz-settled",
  "viz-idle": "bg-viz-idle",
};

/**
 * Living reference for the design system. Every primitive and renderer appears
 * here, so a change to tokens or components can be checked in one place.
 */
export function DesignSystemPage({ fields }: { fields: readonly Field[] }) {
  const [hue, setHue] = useState(String(fields[0]?.hue ?? 262));

  return (
    <FieldScope hue={Number(hue)}>
      <title>{pageTitle("Design system")}</title>
      <Container className="py-16">
        <Heading as="h1" level={1}>
          Design system
        </Heading>
        <Text size="lg" className="mt-4">
          Tokens, primitives and visualization renderers. Switch the field accent to see how every component re-colors from
          a single hue.
        </Text>
        <div className="mt-6">
          <Segmented
            aria-label="Field accent"
            value={hue}
            onValueChange={setHue}
            options={fields.map((f) => ({ value: String(f.hue), label: f.title }))}
          />
        </div>

        <div className="mt-16 space-y-20">
          <Block title="Color">
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {colors.map(([token, use]) => (
                <li key={token}>
                  <div className={`h-16 rounded-panel shadow-sm ${swatch[token]}`} />
                  <p className="mt-2 font-mono text-xs text-ink">{token}</p>
                  <p className="text-xs text-ink-muted">{use}</p>
                </li>
              ))}
            </ul>
          </Block>

          <Block title="Type">
            <div className="space-y-5">
              <Heading as="p" level="display">Display</Heading>
              <Heading as="p" level={1}>Heading 1</Heading>
              <Heading as="p" level={2}>Heading 2</Heading>
              <Heading as="p" level={3}>Heading 3</Heading>
              <Heading as="p" level={4}>Heading 4</Heading>
              <Prose>
                <p>
                  Body copy is set at 17px with a 66 character measure. It supports <strong>strong text</strong>,{" "}
                  <code>inline code</code> and <a href="#type">links</a>.
                </p>
                <ul>
                  <li>Lists for unordered points</li>
                  <li>Kept short and scannable</li>
                </ul>
              </Prose>
            </div>
          </Block>

          <Block title="Controls">
            <div className="flex flex-wrap items-center gap-3">
              <Button intent="primary">Primary</Button>
              <Button intent="accent">Accent</Button>
              <Button intent="secondary">Secondary</Button>
              <Button intent="ghost">Ghost</Button>
              <Button disabled>Disabled</Button>
              <Tooltip content="Tooltips scale from their trigger">
                <Button intent="secondary">Hover me</Button>
              </Tooltip>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Badge>Neutral</Badge>
              <Badge tone="accent">Accent</Badge>
              <Badge tone="outline">Outline</Badge>
              <Kbd>⌘K</Kbd>
            </div>
          </Block>

          <Block title="Lesson blocks">
            <div className="space-y-6">
              <KeyIdea>The one sentence a reader should remember from a lesson.</KeyIdea>
              <Callout kind="note">Notes add context that is useful but not essential.</Callout>
              <Callout kind="tip">Tips share a shortcut or a sharper way to see the idea.</Callout>
              <Callout kind="warn">Warnings point out a common mistake.</Callout>
              <p className="text-sm text-ink-soft">
                <TextLink to="/">TextLink</TextLink> goes to another page of the site through the router, so lessons can
                link to each other without knowing it.
              </p>
              <CodeBlock code={DEMO_CODE} lang="typescript" />
            </div>
          </Block>

          <Block title="List renderer (algorithms)">
            <ArrayVisualizer label="List renderer demo" timeline={ARRAY_DEMO} code={{ source: DEMO_CODE }} />
          </Block>

          <Block title="Diagram renderer (design patterns)">
            <DiagramVisualizer label="Diagram renderer demo" timeline={DIAGRAM_DEMO} />
          </Block>
        </div>
      </Container>
    </FieldScope>
  );
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  const id = title.toLowerCase().replace(/[^a-z]+/g, "-");
  return (
    <section id={id} aria-labelledby={`${id}-title`}>
      <Heading id={`${id}-title`} level={3} className="mb-6 border-b border-line pb-3">
        {title}
      </Heading>
      {children}
    </section>
  );
}
