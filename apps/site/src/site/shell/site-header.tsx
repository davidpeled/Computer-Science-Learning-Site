import { Link, useLocation } from "react-router";
import { Container, NavMenu, NavMenuDropdown, NavMenuItem, NavMenuLink, cn } from "@cs/design-system";
import { site } from "../config";
import { SearchButton } from "../search/command-palette";
import { FieldMenu } from "./field-menu";
import { moreMenuPlace, placeInHeader } from "./header-fit";
import { MobileNav } from "./mobile-nav";
import { MoreMenu } from "./more-menu";
import type { NavField } from "./nav-model";
import { ThemeToggle } from "./theme";
import { Wordmark } from "./wordmark";

export function SiteHeader({ nav }: { nav: NavField[] }) {
  const { pathname } = useLocation();
  const inField = (field: NavField) => pathname === field.href || pathname.startsWith(`${field.href}/`);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/85 backdrop-blur-md supports-[backdrop-filter]:bg-canvas/70">
      <Container className="flex h-(--header-height) items-center gap-6">
        <Link to="/" className="shrink-0 rounded-control whitespace-nowrap outline-offset-4" aria-label={`${site.name} home`}>
          <Wordmark />
        </Link>

        <NavMenu aria-label="Fields" className="hidden lg:block">
          {nav.map((field, index) =>
            field.hasMenu ? (
              <NavMenuDropdown key={field.slug} label={field.title} active={inField(field)} className={placeInHeader(index).inRow}>
                <FieldMenu field={field} />
              </NavMenuDropdown>
            ) : (
              <NavMenuItem key={field.slug} className={placeInHeader(index).inRow}>
                <NavMenuLink
                  render={<Link to={field.href} />}
                  active={inField(field)}
                  className={cn(
                    "block rounded-control px-3 py-1.5 text-sm font-medium whitespace-nowrap text-ink-muted outline-none transition-colors duration-150 ease-out",
                    "focus-visible:outline-2 focus-visible:outline-focus hover-capable:hover:text-ink",
                    inField(field) && "text-ink",
                  )}
                >
                  {field.title}
                </NavMenuLink>
              </NavMenuItem>
            ),
          )}
          <NavMenuDropdown label="More" active={nav.some((field, index) => inField(field) && placeInHeader(index).inRow === "hidden")} className={moreMenuPlace(nav.length)}>
            <MoreMenu nav={nav} />
          </NavMenuDropdown>
        </NavMenu>

        <div className="ml-auto flex items-center gap-1.5">
          <SearchButton />
          <ThemeToggle />
          <MobileNav nav={nav} />
        </div>
      </Container>
    </header>
  );
}
