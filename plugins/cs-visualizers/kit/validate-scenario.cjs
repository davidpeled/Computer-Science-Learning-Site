#!/usr/bin/env node
/*
 * Checks generated visualization pages before they are handed to the user.
 *
 *   node validate-scenario.cjs page.html [more.html ...]
 *
 * Fails (exit code 1) when a scenario is invalid, or when template placeholders
 * ("{{...}}" or "REPLACE") were left in the page. Works with any Node 16+.
 */
/*
 * Scenario validation, shared by two consumers:
 *   - kit.js (inlined into every generated page, to show a readable error instead of a blank stage)
 *   - validate-scenario.cjs (command line, run by the skills before they hand a page to the user)
 * Plain ES5 style on purpose: it is pasted into a browser script as-is.
 */
var MARKS = ["focus", "change", "settled", "accent", "dim"];
var NODE_KINDS = ["client", "class", "interface", "object"];
var EDGE_KINDS = ["uses", "implements", "creates", "notifies"];

function validateScenario(sc) {
  var errors = [];
  function add(message) {
    errors.push(message);
  }
  function isNum(v) {
    return typeof v === "number" && isFinite(v);
  }
  function isInt(v) {
    return isNum(v) && Math.floor(v) === v;
  }
  function oneOf(list) {
    return list.join(", ");
  }

  if (!sc || typeof sc !== "object" || Array.isArray(sc)) return ["The scenario must be a JSON object."];
  var LINEAR = sc.kind === "stack" || sc.kind === "queue";
  if (sc.kind !== "diagram" && sc.kind !== "array" && sc.kind !== "buckets" && !LINEAR) add('"kind" must be "diagram", "array", "buckets", "stack" or "queue".');
  if (!Array.isArray(sc.steps) || sc.steps.length === 0) {
    add('"steps" must be a non-empty array.');
    return errors;
  }

  function checkStepCommon(step, where) {
    if (!step || typeof step !== "object") {
      add(where + " must be an object.");
      return false;
    }
    if (typeof step.caption !== "string" || !step.caption.trim()) add(where + ': "caption" must be a plain sentence.');
    if (step.line !== undefined) {
      var lines = Array.isArray(step.line) ? step.line : [step.line];
      if (!lines.length || !lines.every(function (n) { return isInt(n) && n >= 1; })) {
        add(where + ': "line" must be a line number (1-based) or an array of them.');
      }
    }
    return true;
  }

  if (sc.kind === "diagram") {
    var nodeIds = {};
    var edgeIds = {};
    if (!Array.isArray(sc.nodes) || sc.nodes.length === 0) add('"nodes" must be a non-empty array.');
    (Array.isArray(sc.nodes) ? sc.nodes : []).forEach(function (n, i) {
      var where = "nodes[" + i + "]";
      if (!n || typeof n.id !== "string" || !n.id) return add(where + ': "id" is required.');
      where += ' ("' + n.id + '")';
      if (nodeIds[n.id]) add(where + ": duplicate id.");
      nodeIds[n.id] = true;
      if (typeof n.label !== "string" || !n.label) add(where + ': "label" is required.');
      if (NODE_KINDS.indexOf(n.kind) < 0) add(where + ': "kind" must be one of ' + oneOf(NODE_KINDS) + ".");
      if (!isNum(n.x) || !isNum(n.y) || n.x < 0 || n.x > 100 || n.y < 0 || n.y > 100) {
        add(where + ': "x" and "y" must be numbers from 0 to 100 (percent of the stage).');
      }
      if (n.members !== undefined && (!Array.isArray(n.members) || n.members.some(function (m) { return typeof m !== "string"; }))) {
        add(where + ': "members" must be an array of strings.');
      }
    });
    if (sc.edges !== undefined && !Array.isArray(sc.edges)) add('"edges" must be an array.');
    (Array.isArray(sc.edges) ? sc.edges : []).forEach(function (e, i) {
      var where = "edges[" + i + "]";
      if (!e || typeof e.id !== "string" || !e.id) return add(where + ': "id" is required.');
      where += ' ("' + e.id + '")';
      if (edgeIds[e.id] || nodeIds[e.id]) add(where + ": id must be unique across nodes and edges.");
      edgeIds[e.id] = true;
      if (!nodeIds[e.from]) add(where + ': "from" must be a node id.');
      if (!nodeIds[e.to]) add(where + ': "to" must be a node id.');
      if (EDGE_KINDS.indexOf(e.kind) < 0) add(where + ': "kind" must be one of ' + oneOf(EDGE_KINDS) + ".");
    });
    sc.steps.forEach(function (step, i) {
      var where = "steps[" + i + "]";
      if (!checkStepCommon(step, where)) return;
      if (step.marks !== undefined) {
        if (!step.marks || typeof step.marks !== "object") add(where + ': "marks" must be an object.');
        else {
          Object.keys(step.marks).forEach(function (id) {
            if (!nodeIds[id] && !edgeIds[id]) add(where + ': marks refers to unknown id "' + id + '".');
            if (MARKS.indexOf(step.marks[id]) < 0) add(where + ': mark for "' + id + '" must be one of ' + oneOf(MARKS) + ".");
          });
        }
      }
      if (step.hidden !== undefined) {
        if (!Array.isArray(step.hidden)) add(where + ': "hidden" must be an array of node ids.');
        else
          step.hidden.forEach(function (id) {
            if (!nodeIds[id]) add(where + ': hidden refers to unknown node "' + id + '".');
          });
      }
      if (step.message !== undefined) {
        var m = step.message;
        if (!m || !edgeIds[m.edge]) add(where + ': message "edge" must be an edge id.');
        if (!m || typeof m.label !== "string" || !m.label) add(where + ': message "label" is required.');
      }
    });
  }

  if (sc.kind === "array") {
    if (sc.view !== undefined && sc.view !== "bars" && sc.view !== "bubbles") add('"view" must be "bars" or "bubbles".');
    var first = sc.steps[0] && sc.steps[0].items;
    var ids = {};
    if (!Array.isArray(first) || first.length === 0) add("steps[0].items must be a non-empty array.");
    else first.forEach(function (it) { ids[it && it.id] = true; });
    sc.steps.forEach(function (step, i) {
      var where = "steps[" + i + "]";
      if (!checkStepCommon(step, where)) return;
      if (!Array.isArray(step.items)) return add(where + ': "items" must be an array of {id, value}.');
      if (Array.isArray(first) && step.items.length !== first.length) add(where + ": every step must list the same items as steps[0].");
      step.items.forEach(function (it) {
        if (!it || typeof it.id !== "string" || !isNum(it.value)) add(where + ': each item needs a string "id" and a number "value".');
        else if (!ids[it.id]) add(where + ': item "' + it.id + '" does not exist in steps[0]. Ids must stay the same across steps.');
      });
      Object.keys(step.marks || {}).forEach(function (id) {
        if (!ids[id]) add(where + ': marks refers to unknown item "' + id + '".');
        if (MARKS.indexOf(step.marks[id]) < 0) add(where + ': mark for "' + id + '" must be one of ' + oneOf(MARKS) + ".");
      });
      (step.pointers || []).forEach(function (p) {
        if (!p || typeof p.label !== "string" || !isInt(p.index) || p.index < 0 || p.index >= step.items.length) {
          add(where + ': each pointer needs a "label" and an "index" inside the list.');
        }
      });
      if (step.range !== undefined && (!Array.isArray(step.range) || step.range.length !== 2 || !step.range.every(isInt))) {
        add(where + ': "range" must be [start, end] indexes.');
      }
    });
  }

  if (sc.kind === "buckets") {
    var bucketIds = {};
    var bucketCount = -1;
    var itemsOf = function (step) {
      var all = [];
      (Array.isArray(step.input) ? step.input : []).forEach(function (it) { all.push(it); });
      (Array.isArray(step.output) ? step.output : []).forEach(function (it) { all.push(it); });
      (Array.isArray(step.buckets) ? step.buckets : []).forEach(function (b) {
        ((b && Array.isArray(b.items)) ? b.items : []).forEach(function (it) { all.push(it); });
      });
      return all;
    };
    var firstItems = sc.steps[0] ? itemsOf(sc.steps[0]) : [];
    if (!firstItems.length) add("steps[0] must list its items in input, buckets and output.");
    firstItems.forEach(function (it) { if (it) bucketIds[it.id] = true; });
    sc.steps.forEach(function (step, i) {
      var where = "steps[" + i + "]";
      if (!checkStepCommon(step, where)) return;
      if (!Array.isArray(step.input) || !Array.isArray(step.output) || !Array.isArray(step.buckets)) {
        return add(where + ': "input", "buckets" and "output" must all be arrays.');
      }
      if (bucketCount < 0) bucketCount = step.buckets.length;
      if (step.buckets.length !== bucketCount || !step.buckets.length) add(where + ": every step needs the same, non-zero number of buckets.");
      step.buckets.forEach(function (b, n) {
        if (!b || typeof b.label !== "string" || !b.label || !Array.isArray(b.items)) add(where + ": buckets[" + n + '] needs a "label" and an "items" array.');
      });
      var here = itemsOf(step);
      if (here.length !== firstItems.length) add(where + ": every item must be in exactly one place (input, a bucket, or output), and no item may appear or vanish.");
      var seen = {};
      here.forEach(function (it) {
        if (!it || typeof it.id !== "string" || !isNum(it.value)) add(where + ': each item needs a string "id" and a number "value".');
        else if (!bucketIds[it.id]) add(where + ': item "' + it.id + '" does not exist in steps[0]. Ids must stay the same across steps.');
        else if (seen[it.id]) add(where + ': item "' + it.id + '" appears twice.');
        else seen[it.id] = true;
      });
      Object.keys(step.marks || {}).forEach(function (id) {
        if (!bucketIds[id]) add(where + ': marks refers to unknown item "' + id + '".');
        if (MARKS.indexOf(step.marks[id]) < 0) add(where + ': mark for "' + id + '" must be one of ' + oneOf(MARKS) + ".");
      });
    });
  }

  if (LINEAR) {
    var linearIds = {};
    var linearItems = function (step) {
      var all = [];
      ["waiting", "items", "done"].forEach(function (place) {
        (Array.isArray(step[place]) ? step[place] : []).forEach(function (it) { all.push(it); });
      });
      return all;
    };
    var linearFirst = sc.steps[0] ? linearItems(sc.steps[0]) : [];
    if (!linearFirst.length) add('steps[0] must list its items in "waiting", "items" and "done".');
    linearFirst.forEach(function (it) { if (it) linearIds[it.id] = true; });
    sc.steps.forEach(function (step, i) {
      var where = "steps[" + i + "]";
      if (!checkStepCommon(step, where)) return;
      if (!Array.isArray(step.waiting) || !Array.isArray(step.items) || !Array.isArray(step.done)) {
        return add(where + ': "waiting", "items" and "done" must all be arrays.');
      }
      var here = linearItems(step);
      if (here.length !== linearFirst.length) add(where + ": every item must be in exactly one place (waiting, items, or done), and no item may appear or vanish.");
      var seen = {};
      here.forEach(function (it) {
        if (!it || typeof it.id !== "string" || typeof it.label !== "string" || !it.label) add(where + ': each item needs a string "id" and a short string "label".');
        else if (!linearIds[it.id]) add(where + ': item "' + it.id + '" does not exist in steps[0]. Ids must stay the same across steps.');
        else if (seen[it.id]) add(where + ': item "' + it.id + '" appears twice.');
        else seen[it.id] = true;
      });
      Object.keys(step.marks || {}).forEach(function (id) {
        if (!linearIds[id]) add(where + ': marks refers to unknown item "' + id + '".');
        if (MARKS.indexOf(step.marks[id]) < 0) add(where + ': mark for "' + id + '" must be one of ' + oneOf(MARKS) + ".");
      });
    });
  }

  return errors;
}

if (typeof module !== "undefined" && module.exports) module.exports = { validateScenario: validateScenario };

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
