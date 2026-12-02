/**
 * Site identity. The one place to change the name or description.
 * Everything else (header, footer, page titles, index.html) reads from here.
 */
export const site = {
  name: "CS learning site",
  description: "Learn computer science by watching ideas work, one step at a time. Free, visual lessons.",
  /** GitHub "owner/repo" that hosts the skills marketplace. Must match the git remote. */
  repo: "davidpeled/Computer-Science-Learning-Site",
  /** Public URL of the deployed site (GitHub Pages). Used for link previews. */
  url: "https://davidpeled.github.io/Computer-Science-Learning-Site/",
} as const;

/** Browser tab title: "Part · Part · Site name". With no parts, just the site name. */
export function pageTitle(...parts: string[]): string {
  return [...parts, site.name].join(" · ");
}
