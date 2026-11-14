import { Link } from "react-router";
import { FieldScope, NavMenuLink } from "@cs/design-system";
import type { NavField } from "./nav-model";

/**
 * The dropdown panel for one field: its categories (for design patterns: the types of
 * patterns), each with its lessons. Categories without lessons say "Coming soon".
 */
export function FieldMenu({ field }: { field: NavField }) {
  return (
    <FieldScope hue={field.hue} className="w-[min(46rem,calc(100vw-2.5rem))] p-5">
      <div className="flex items-baseline justify-between gap-6 border-b border-line pb-3">
        <p className="text-sm text-ink-soft">{field.tagline}</p>
        <NavMenuLink
          render={<Link to={field.href} />}
          className="shrink-0 rounded-control text-sm font-medium text-accent-strong outline-none focus-visible:outline-2 focus-visible:outline-focus"
        >
          See all
        </NavMenuLink>
      </div>

      <ul className="mt-4 grid gap-x-6 gap-y-5 sm:grid-cols-3">
        {field.groups.map((group) => (
          <li key={group.slug}>
            <NavMenuLink
              render={<Link to={group.href} />}
              className="rounded-control font-semibold text-ink outline-none transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-focus hover-capable:hover:text-accent-strong"
            >
              {group.title}
            </NavMenuLink>
            <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">{group.summary}</p>
            {group.lessons.length > 0 ? (
              <ul className="mt-2 space-y-0.5">
                {group.lessons.map((lesson) => (
                  <li key={lesson.href}>
                    <NavMenuLink
                      render={<Link to={lesson.href} />}
                      className="-mx-2 block rounded-control px-2 py-1 text-sm text-ink-soft outline-none transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-focus hover-capable:hover:bg-accent-soft hover-capable:hover:text-ink"
                    >
                      {lesson.title}
                    </NavMenuLink>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-xs text-ink-muted">Coming soon</p>
            )}
          </li>
        ))}
      </ul>
    </FieldScope>
  );
}
