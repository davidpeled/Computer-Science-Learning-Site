/**
 * Site identity. The one place to change the name or description.
 * Everything else (header, footer, page titles, index.html) reads from here.
 */
export const site = {
  name: "CS learning site",
  description: "Learn computer science by watching ideas work, one step at a time. Free, visual lessons.",
  /** GitHub "owner/repo" that hosts the skills marketplace. Set it once the repo is public. */
  repo: "<owner>/<repo>",
} as const;

/** Browser tab title: "Part · Part · Site name". With no parts, just the site name. */
export function pageTitle(...parts: string[]): string {
  return [...parts, site.name].join(" · ");
}
