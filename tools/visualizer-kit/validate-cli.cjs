#!/usr/bin/env node
/*
 * Checks generated visualization pages before they are handed to the user.
 *
 *   node validate-scenario.cjs page.html [more.html ...]
 *
 * Fails (exit code 1) when a scenario is invalid, or when template placeholders
 * ("{{...}}" or "REPLACE") were left in the page. Works with any Node 16+.
 */
/*VALIDATE*/
const fs = require("node:fs");

const files = process.argv.slice(2);
if (files.length === 0) {
  console.error("Usage: node validate-scenario.cjs <page.html> [...]");
  process.exit(2);
}

let failed = false;
for (const file of files) {
  const problems = [];
  const html = fs.readFileSync(file, "utf8");

  const scenarios = [...html.matchAll(/<script[^>]*type="application\/json"[^>]*>([\s\S]*?)<\/script>/g)];
  if (scenarios.length === 0) problems.push('No <script type="application/json"> scenario found.');
  for (const [, body] of scenarios) {
    try {
      problems.push(...validateScenario(JSON.parse(body)));
    } catch (error) {
      problems.push(`Scenario is not valid JSON: ${error.message}`);
    }
  }

  const leftovers = html.match(/\{\{[^}]*\}\}|REPLACE/g);
  if (leftovers) problems.push(`Template placeholders left in the page: ${[...new Set(leftovers)].slice(0, 5).join(", ")}`);

  if (problems.length) {
    failed = true;
    console.error(`✖ ${file}`);
    for (const problem of problems) console.error(`  - ${problem}`);
  } else {
    console.log(`✔ ${file}`);
  }
}
process.exit(failed ? 1 : 0);
