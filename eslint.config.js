import { readdirSync } from "node:fs";
import js from "@eslint/js";
import nx from "@nx/eslint-plugin";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import globals from "globals";
import tseslint from "typescript-eslint";

/**
 * Architecture boundaries. Every Nx project carries tags (see its project.json), and
 * @nx/enforce-module-boundaries turns the rules below into lint errors. Dependencies only point downward:
 *
 *   site (app) ─▶ fields (registry) ─▶ <field> ─▶ lesson-<slug> ─▶ <field>-shared ─▶ visualization ─▶ design-system
 *                                                          └──────────────┴──────────▶ kernel
 *
 *  - kernel, design-system: depend on no project (visualization: design-system only)
 *  - <field>-shared:        scope:shared libs only (kernel, design-system, visualization)
 *  - lesson-<slug>:         its own field's shared lib + scope:shared. Never another lesson, the field
 *                           lib, or another field
 *  - <field>:               its own lessons and shared lib + scope:shared (never another field)
 *  - fields (registry):     field libs + scope:shared
 *  - site:                  anything
 *  - e2e projects:          the e2e kit only (site-e2e, and lesson-<slug>-e2e in libs/fields/<field>/e2e)
 *
 * UI libraries (Base UI, cmdk, motion) are reached only through the design system,
 * so swapping or upgrading one touches one folder. Icons (lucide-react) and state
 * (zustand) are allowed everywhere on purpose.
 *
 * Field tags come from the folders in libs/fields, so a new field is covered automatically.
 */

const fieldNames = readdirSync(new URL("./libs/fields", import.meta.url), { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && entry.name !== "registry")
  .map((entry) => entry.name);

const restrict = (patterns) => ({
  "no-restricted-imports": ["error", { patterns }],
});

const noDirectUiLibs = {
  group: ["@base-ui/*", "cmdk", "motion", "motion/*"],
  message: "Use the design system's wrappers and re-exports ('@cs/design-system') so each UI library lives in one place.",
};

export default tseslint.config(
  { ignores: ["dist", "coverage", "**/template/**", ".claude", "plugins", "tools", ".nx"] },
  {
    files: ["**/*.{ts,tsx}"],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    languageOptions: { ecmaVersion: 2023, globals: globals.browser },
    plugins: { "react-hooks": reactHooks, "react-refresh": reactRefresh, "@nx": nx },
    rules: {
      ...reactHooks.configs.recommended.rules,
      // The design system co-locates variants/hooks with components on purpose.
      "react-refresh/only-export-components": "off",
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
      "@nx/enforce-module-boundaries": [
        "error",
        {
          enforceBuildableLibDependency: false,
          allow: [],
          depConstraints: [
            { sourceTag: "type:app", notDependOnLibsWithTags: [] },
            { sourceTag: "type:registry", onlyDependOnLibsWithTags: ["type:field", "scope:shared"] },
            { sourceTag: "type:field", onlyDependOnLibsWithTags: ["type:lesson", "type:field-shared", "scope:shared"] },
            { sourceTag: "type:lesson", onlyDependOnLibsWithTags: ["type:field-shared", "scope:shared"] },
            { sourceTag: "type:field-shared", onlyDependOnLibsWithTags: ["scope:shared"] },
            { sourceTag: "type:visualization", onlyDependOnLibsWithTags: ["type:design-system"] },
            { sourceTag: "type:design-system", onlyDependOnLibsWithTags: [] },
            { sourceTag: "type:kernel", onlyDependOnLibsWithTags: [] },
            // e2e projects drive the built site through a browser: they import the e2e kit, never app code.
            { sourceTag: "type:e2e", onlyDependOnLibsWithTags: ["type:e2e-kit"] },
            { sourceTag: "type:e2e-kit", onlyDependOnLibsWithTags: [] },
            ...fieldNames.map((name) => ({ sourceTag: `field:${name}`, onlyDependOnLibsWithTags: [`field:${name}`, "scope:shared"] })),
          ],
        },
      ],
    },
  },
  {
    files: ["libs/kernel/**"],
    rules: restrict([{ group: ["react-dom", "react-router"], message: "The kernel is pure domain language." }]),
  },
  {
    files: ["libs/visualization/**", "apps/site/**"],
    rules: restrict([noDirectUiLibs]),
  },
  {
    files: ["libs/fields/**"],
    rules: restrict([
      { group: ["react-router"], message: "Fields are content; routing and chrome belong to the site." },
      noDirectUiLibs,
    ]),
  },
  {
    // A separate rule name, so it does not replace the import restrictions above.
    files: ["libs/fields/*/lessons/**/*.tsx"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "JSXAttribute[name.name='aria-pressed']",
          message: "Use ToggleChip from @cs/design-system for on/off choices in lessons, not a hand-styled button.",
        },
      ],
    },
  },
  {
    files: ["**/*.test.ts"],
    rules: { "@typescript-eslint/no-non-null-assertion": "off" },
  },
);
