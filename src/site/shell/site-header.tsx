import { Link, NavLink } from "react-router";
import { Container, cn } from "@/design-system";
import type { Field } from "@/kernel";
import { site } from "../config";
import { SearchButton } from "../search/command-palette";
import { ThemeToggle } from "./theme";
import { Wordmark } from "./wordmark";

export function SiteHeader({ fields }: { fields: readonly Field[] }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/85 backdrop-blur-md supports-[backdrop-filter]:bg-canvas/70">
      <Container className="flex h-(--header-height) items-center gap-6">
        <Link to="/" className="rounded-control outline-offset-4" aria-label={`${site.name} home`}>
          <Wordmark />
        </Link>

        <nav aria-label="Fields" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {fields.map((field) => (
              <li key={field.slug}>
                <NavLink
                  to={`/${field.slug}`}
                  className={({ isActive }) =>
                    cn(
                      "rounded-control px-3 py-1.5 text-sm font-medium text-ink-muted transition-colors duration-150 ease-out",
                      "hover-capable:hover:text-ink",
                      isActive && "text-ink",
                    )
                  }
                >
                  {field.title}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <SearchButton />
          <ThemeToggle />
        </div>
      </Container>
    </header>
  );
}
