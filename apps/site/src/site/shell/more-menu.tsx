import { Link } from "react-router";
import { FieldScope, NavMenuLink, cn } from "@cs/design-system";
import { placeInHeader } from "./header-fit";
import type { NavField } from "./nav-model";

/**
 * The fields that have no room of their own in the header: each one's name, what it
 * covers, and links to its categories. A field that does have room at the current width
 * is hidden here, so no field is ever listed twice.
 */
export function MoreMenu({ nav }: { nav: NavField[] }) {
  return (
    <ul className="grid w-[min(46rem,calc(100vw-2.5rem))] grid-cols-2 gap-x-8 gap-y-6 p-5">
      {nav.map((field, index) => (
        <li key={field.slug} className={placeInHeader(index).inMore}>
          <FieldScope hue={field.hue}>
            <NavMenuLink
              render={<Link to={field.href} />}
              className={cn(
                "flex items-center gap-2.5 rounded-control font-semibold text-ink outline-none transition-colors duration-150 ease-out",
                "focus-visible:outline-2 focus-visible:outline-focus hover-capable:hover:text-accent-strong",
              )}
            >
              <span aria-hidden className="h-4 w-1 rounded-pill bg-accent" />
              {field.title}
            </NavMenuLink>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">{field.tagline}</p>
            <ul className="mt-2 flex flex-wrap gap-x-1 gap-y-0.5">
              {field.groups.map((group) => (
                <li key={group.slug} className="-ml-2 mr-1">
                  <NavMenuLink
                    render={<Link to={group.href} />}
                    className={cn(
                      "block rounded-control px-2 py-1 text-sm text-ink-soft outline-none transition-colors duration-150 ease-out",
                      "focus-visible:outline-2 focus-visible:outline-focus hover-capable:hover:bg-accent-soft hover-capable:hover:text-ink",
                    )}
                  >
                    {group.title}
                  </NavMenuLink>
                </li>
              ))}
            </ul>
          </FieldScope>
        </li>
      ))}
    </ul>
  );
}
