import { readdirSync } from "node:fs";
import js from "@eslint/js";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import globals from "globals";
import tseslint from "typescript-eslint";

/**
 * Architecture boundaries (DDD layers). Dependencies only point downward:
 *
 *   app ─▶ site ─▶ fields/<x> ─▶ visualization ─▶ design-system
 *                         └──────────▶ kernel
 *
 *  - kernel:        imports nothing from the app (pure domain language)
 *  - design-system: imports nothing but itself
 *  - visualization: design-system only (never kernel or a field)
 *  - fields/<x>:    kernel, design-system, visualization — never another field,
 *                   never the field registry, never site/app
 *  - site:          anything except app
 *
 * UI libraries (Base UI, cmdk, motion) are reached only through the design system,
 * so swapping or upgrading one touches one folder. Icons (lucide-react) and state
 * (zustand) are allowed everywhere on purpose.
 *
 * Field rules are generated from the folders in src/fields, so a new field is
 * covered automatically.
 */

const fieldNames = readdirSync(new URL("./src/fields", import.meta.url), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

/** Lesson folders of a field (topics/<slug>), without the scaffold template. */
function topicNames(field) {
  try {
    return readdirSync(new URL(`./src/fields/${field}/topics`, import.meta.url), { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && !entry.name.startsWith("_"))
      .map((entry) => entry.name);
  } catch {
    return [];
  }
}

const restrict = (patterns) => ({
  "no-restricted-imports": ["error", { patterns }],
});

const noDeepDesignSystem = {
  group: ["@/design-system/*"],
  message: "Import from '@/design-system' (its public API), not internal paths.",
};

const noDeepVisualization = {
  group: ["@/visualization/*"],
  message: "Import from '@/visualization' (its public API), not internal paths.",
};

const noDirectUiLibs = {
  group: ["@base-ui/*", "cmdk", "motion", "motion/*"],
  message: "Use the design system's wrappers and re-exports ('@/design-system') so each UI library lives in one place.",
};

/** Imports a field may not make: the registry, other fields (alias or relative), and app layers. */
function fieldRules(name, extra = []) {
  const others = fieldNames.filter((other) => other !== name);
  const message = `Field "${name}" may not import other fields or the registry. Promote shared code to visualization or design-system.`;
  return restrict([
    { group: ["@/fields", ...others.flatMap((other) => [`@/fields/${other}`, `@/fields/${other}/**`])], message },
    // Relative escapes (../other-field/...). Anchored, so a folder that merely shares a field's name is fine.
    ...others.map((other) => ({ regex: `^(\\.\\./)+${other}(/|$)`, message })),
    { group: ["@/site*", "@/app*", "react-router"], message: "Fields are content; routing and chrome belong to site/app." },
    noDeepDesignSystem,
    noDeepVisualization,
    noDirectUiLibs,
    ...extra,
  ]);
}

/**
 * Lessons are self-contained: each one has its own code, scenario and tests, and can be edited or
 * deleted (with its skill) without touching another. Sharing goes through the field or @/visualization.
 */
function topicRules(field, topic) {
  const message = `Lesson "${topic}" may not import another lesson of "${field}". Copy what you need, or move shared code up to the field.`;
  const others = topicNames(field).filter((other) => other !== topic);
  return fieldRules(
    field,
    others.map((other) => ({ regex: `^(\\.\\./)+${other}(/|$)`, message })),
  );
}

export default tseslint.config(
  { ignores: ["dist", "coverage", "src/**/_template/**", ".claude", "plugins", "tools"] },
  {
    files: ["**/*.{ts,tsx}"],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    languageOptions: { ecmaVersion: 2023, globals: globals.browser },
    plugins: { "react-hooks": reactHooks, "react-refresh": reactRefresh },
    rules: {
      ...reactHooks.configs.recommended.rules,
      // The design system co-locates variants/hooks with components on purpose.
      "react-refresh/only-export-components": "off",
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
    },
  },
  {
    files: ["src/kernel/**"],
    rules: restrict([{ group: ["@/*", "react-dom", "react-router"], message: "The kernel is pure domain language." }]),
  },
  {
    files: ["src/design-system/**"],
    rules: restrict([
      { group: ["@/kernel*", "@/visualization*", "@/fields*", "@/site*", "@/app*"], message: "The design system depends on nothing app-specific." },
    ]),
  },
  {
    files: ["src/visualization/**"],
    rules: restrict([
      { group: ["@/kernel*", "@/fields*", "@/site*", "@/app*"], message: "The visualization engine depends only on the design system." },
      noDeepDesignSystem,
      noDirectUiLibs,
    ]),
  },
  ...fieldNames.map((name) => ({ files: [`src/fields/${name}/**`], rules: fieldRules(name) })),
  // Declared after the field rules: a later "no-restricted-imports" replaces the earlier one, so these repeat them.
  ...fieldNames.flatMap((field) =>
    topicNames(field).map((topic) => ({ files: [`src/fields/${field}/topics/${topic}/**`], rules: topicRules(field, topic) })),
  ),
  {
    // A separate rule name, so it does not replace the import restrictions above.
    files: ["src/fields/*/topics/**/*.tsx"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "JSXAttribute[name.name='aria-pressed']",
          message: "Use ToggleChip from @/design-system for on/off choices in lessons, not a hand-styled button.",
        },
      ],
    },
  },
  {
    files: ["src/site/**"],
    rules: restrict([
      { group: ["@/app*"], message: "site is composed by app, not the other way round." },
      noDeepDesignSystem,
      noDeepVisualization,
      noDirectUiLibs,
    ]),
  },
  {
    files: ["**/*.test.ts"],
    rules: { "@typescript-eslint/no-non-null-assertion": "off" },
  },
);
