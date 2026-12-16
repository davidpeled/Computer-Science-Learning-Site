import { Link, Outlet, ScrollRestoration } from "react-router";
import { LinkProvider, type RouteLinkRender } from "@cs/design-system";
import { catalog } from "@cs/fields";
import { CommandPalette } from "../site/search/command-palette";
import { buildSearchIndex } from "../site/search/search-index";
import { buildNavModel } from "../site/shell/nav-model";
import { SiteFooter } from "../site/shell/site-footer";
import { SiteHeader } from "../site/shell/site-header";
import { ThemeSync } from "../site/shell/theme";

const searchEntries = buildSearchIndex(catalog);
const nav = buildNavModel(catalog);

/** Lessons link to each other through the design system's RouteLink, which renders the router's Link here. */
const routerLink: RouteLinkRender = (props) => <Link {...props} />;

export function RootLayout() {
  return (
    <LinkProvider render={routerLink}>
      <ThemeSync />
      <a
        href="#main"
        className="sr-only z-50 rounded-control bg-surface px-4 py-2 shadow-md focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <div className="flex min-h-svh flex-col">
        <SiteHeader nav={nav} />
        <main id="main" className="flex-1">
          <Outlet />
        </main>
        <SiteFooter fields={catalog.fields} />
      </div>
      <CommandPalette entries={searchEntries} />
      <ScrollRestoration />
    </LinkProvider>
  );
}
