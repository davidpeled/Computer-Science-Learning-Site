import { createContext, useContext, type ReactNode } from "react";
import { cn } from "../utils/cn";

/**
 * Links inside content (a lesson pointing at another lesson) without the content knowing the router.
 *
 * Fields are content and may not import react-router, and a plain `<a href="/automata/dfa">` would miss the
 * site's base path (GitHub Pages serves it under /<repo>/) and reload the whole page. So the site provides its
 * router's link once, with `<LinkProvider>`, and content renders `<RouteLink to="/automata/dfa">`. Outside a
 * provider (a unit test, a story) it falls back to a plain anchor.
 */
export interface RouteLinkComponentProps {
  /** A site path, such as "/automata/dfa" or "/automata#regular". */
  to: string;
  className?: string;
  children?: ReactNode;
}

/** Draws one link. The site passes one that renders its router's link; a function, so no component is made during render. */
export type RouteLinkRender = (props: RouteLinkComponentProps) => ReactNode;

const plainLink: RouteLinkRender = ({ to, className, children }) => (
  <a href={to} className={className}>
    {children}
  </a>
);

const LinkContext = createContext<RouteLinkRender>(plainLink);

/** Makes every `RouteLink` below it render with `render` (the site passes one that renders react-router's Link). */
export function LinkProvider({ render, children }: { render: RouteLinkRender; children: ReactNode }) {
  return <LinkContext.Provider value={render}>{children}</LinkContext.Provider>;
}

/** A link to another page of the site. Unstyled: inside `Prose` it looks like a text link, elsewhere pass a className. */
export function RouteLink(props: RouteLinkComponentProps) {
  return useContext(LinkContext)(props);
}

/** The look of a link in running text: the same as a link inside `Prose`, for links in tables, figures and lists. */
export const textLinkStyles =
  "font-medium text-accent-strong underline decoration-accent/40 underline-offset-3 transition-colors duration-150 hover-capable:hover:decoration-accent";

/** A link to another page of the site, styled as a text link. */
export function TextLink({ className, ...props }: RouteLinkComponentProps) {
  return <RouteLink className={cn(textLinkStyles, className)} {...props} />;
}
