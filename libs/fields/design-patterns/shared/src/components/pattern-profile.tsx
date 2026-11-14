import { Check, X } from "lucide-react";
import { Heading, cn } from "@cs/design-system";
import type { PatternProfile } from "../domain/pattern";

/** Problem → solution, who takes part, and when (not) to use it. */
export function PatternProfileCard({ profile, className }: { profile: PatternProfile; className?: string }) {
  return (
    <div className={cn("grid gap-6", className)}>
      <dl className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-panel bg-surface-sunken p-5">
          <dt className="text-sm font-semibold text-ink-muted">The problem</dt>
          <dd className="mt-1.5 text-base leading-relaxed text-ink">{profile.problem}</dd>
        </div>
        <div className="rounded-panel bg-accent-soft p-5">
          <dt className="text-sm font-semibold text-accent-strong">The move</dt>
          <dd className="mt-1.5 text-base leading-relaxed text-ink">{profile.solution}</dd>
        </div>
      </dl>

      <div>
        <Heading as="h3" level={4}>
          Who takes part
        </Heading>
        <dl className="mt-3 divide-y divide-line overflow-hidden rounded-panel bg-surface shadow-sm">
          {profile.participants.map((p) => (
            <div key={p.name} className="grid gap-1 px-4 py-3 sm:grid-cols-[10rem_1fr] sm:gap-4">
              <dt className="font-mono text-sm font-semibold text-ink">{p.name}</dt>
              <dd className="text-sm text-ink-soft">{p.role}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <UseList title="Reach for it when" items={profile.useWhen} positive />
        <UseList title="Skip it when" items={profile.avoidWhen} />
      </div>
    </div>
  );
}

function UseList({ title, items, positive = false }: { title: string; items: string[]; positive?: boolean }) {
  const Icon = positive ? Check : X;
  return (
    <div>
      <Heading as="h3" level={4}>
        {title}
      </Heading>
      <ul className="mt-3 space-y-2">
        {items.map((item) => (
          <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-ink-soft">
            <Icon aria-hidden className={cn("mt-0.5 size-4 shrink-0", positive ? "text-tip" : "text-ink-muted")} />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
