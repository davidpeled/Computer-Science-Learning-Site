/**
 * Enforces the rule: every lesson that visualizes a concept ships a visualizer skill.
 *
 *   libs/fields/<field>/lessons/<slug>  ⇄  plugins/cs-visualizers/skills/visualize-<slug>/SKILL.md
 *
 * See docs/VISUALIZER-SKILLS.md. These tests are why a lesson cannot be added, or published
 * with unfinished skill text, without its skill.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { fields } from "../libs/fields/registry/src/index.ts";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SKILLS_DIR = join(ROOT, "plugins", "cs-visualizers", "skills");
/** Skills that are not tied to one lesson. */
const GENERIC_SKILLS = ["visualize-concept", "pr-recap"];

function parseSkill(name) {
  const file = join(SKILLS_DIR, name, "SKILL.md");
  if (!existsSync(file)) return undefined;
  const text = readFileSync(file, "utf8");
  const match = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) return { text, frontmatter: undefined, body: text };
  const field = (key) => match[1].match(new RegExp(`^${key}:\\s*(.+)$`, "m"))?.[1]?.trim();
  return { text, frontmatter: { name: field("name"), description: field("description") }, body: match[2] };
}

const lessons = fields.flatMap((field) =>
  field.topics.map((topic) => ({ field: field.slug, fieldTitle: field.title, hue: field.hue, topic, skill: `visualize-${topic.slug}` })),
);
const skillDirs = readdirSync(SKILLS_DIR, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

describe("visualizer skills", () => {
  it("every skill is well formed and points at the kit guide", () => {
    for (const name of skillDirs) {
      const skill = parseSkill(name);
      expect(skill, `${name}/SKILL.md is missing`).toBeDefined();
      expect(skill.frontmatter, `${name}/SKILL.md needs --- frontmatter ---`).toBeDefined();
      expect(skill.frontmatter.name, `${name}: frontmatter "name" must equal the folder name`).toBe(name);
      expect(skill.frontmatter.description, `${name}: a one-line "description" is required`).toBeTruthy();
      expect(skill.frontmatter.description.length, `${name}: description is over 1024 characters`).toBeLessThanOrEqual(1024);
      expect(skill.body, `${name}: must reference ../../kit/GUIDE.md`).toContain("../../kit/GUIDE.md");
    }
  });

  it("topic slugs are unique across fields, since skills are named after them", () => {
    const seen = new Map();
    for (const { field, topic } of lessons) {
      expect(seen.has(topic.slug), `Topic slug "${topic.slug}" is used by both "${seen.get(topic.slug)}" and "${field}". Rename one.`).toBe(false);
      seen.set(topic.slug, field);
    }
  });

  it("every lesson has a skill (run `pnpm new:topic`, or restore the skill)", () => {
    const missing = lessons.filter(({ skill }) => !skillDirs.includes(skill)).map(({ field, topic, skill }) => `${field}/${topic.slug} → plugins/cs-visualizers/skills/${skill}/SKILL.md`);
    expect(missing, `Lessons without a visualizer skill:\n${missing.join("\n")}`).toEqual([]);
  });

  it("every skill belongs to a lesson (delete the skill when you delete its lesson)", () => {
    const wanted = new Set([...GENERIC_SKILLS, ...lessons.map(({ skill }) => skill)]);
    const orphans = skillDirs.filter((name) => !wanted.has(name));
    expect(orphans, `Skills without a lesson: ${orphans.join(", ")}`).toEqual([]);
  });

  it("each lesson's skill carries its field's accent hue and name (they are copied text)", () => {
    for (const { field, fieldTitle, hue, skill } of lessons) {
      const text = parseSkill(skill)?.text ?? "";
      expect(text, `${skill}: {{FIELD_HUE}} must be ${hue} (the "${field}" field's hue)`).toContain("`{{FIELD_HUE}}` = `" + hue + "`");
      expect(text, `${skill}: {{FIELD_NAME}} must be "${fieldTitle}"`).toContain("`{{FIELD_NAME}}` = `" + fieldTitle + "`");
    }
  });

  it("published lessons have a finished skill (no TODO left)", () => {
    const unfinished = lessons
      .filter(({ topic }) => topic.status !== "draft")
      .filter(({ skill }) => /\bTODO\b/.test(parseSkill(skill)?.text ?? ""))
      .map(({ field, topic, skill }) => `${field}/${topic.slug} (${skill})`);
    expect(unfinished, `Published lessons whose skill still has TODOs:\n${unfinished.join("\n")}`).toEqual([]);
  });
});
