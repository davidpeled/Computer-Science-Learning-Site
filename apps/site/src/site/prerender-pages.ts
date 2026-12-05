import { createCatalog } from "@cs/kernel";
import { fields } from "@cs/fields";
import { pageTitle, site } from "./config";

/** One page whose <head> is prerendered at build time (see apps/site/prerender.ts). */
export interface PrerenderPage {
  /** Route without leading or trailing slash; "" is the home page. */
  path: string;
  title: string;
  description: string;
  type: "website" | "article";
}

/**
 * Every route a reader can land on: home, each field, each published lesson.
 * Built from its own catalog without includeDrafts, so drafts never get a page,
 * whatever mode the build-time loader runs in.
 */
export function prerenderPages(): PrerenderPage[] {
  const catalog = createCatalog(fields);
  return [
    { path: "", title: pageTitle(), description: site.description, type: "website" },
    ...catalog.fields.flatMap((field) => [
      { path: field.slug, title: pageTitle(field.title), description: field.description, type: "website" as const },
      ...catalog.topicsOf(field).map((topic) => ({
        path: `${field.slug}/${topic.slug}`,
        title: pageTitle(topic.title, field.title),
        description: topic.summary,
        type: "article" as const,
      })),
    ]),
  ];
}
