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
// Mirrors GROWTH_FNS in the site's growth-layout.ts; scripts/kit.test.mjs checks they agree.
var GROWTH_FUNCTIONS = ["1", "log n", "n", "n log n", "n^2", "n^3", "2^n", "n!"];
// Mirror CLASS_MAP_CLASSES, CLASS_MAP_REGIONS and the slot counts in the site's class-map-layout.ts; scripts/kit.test.mjs checks they agree.
var CLASS_IDS = ["expspace", "exptime", "pspace", "np", "conp", "nphard", "npc", "p", "nl", "l"];
// Mirror TRUTH_MAX_COLUMNS, TRUTH_MAX_ROWS, TRUTH_LABEL_MAX, TRUTH_CELL_MAX and TRUTH_NOTE_MAX in the site's truth-table-layout.ts; scripts/kit.test.mjs checks they agree.
var TT_LIMITS = { columns: 8, rows: 16, label: 18, cell: 6, note: 24 };
// Mirror the TRACE_* limits in the site's trace-layout.ts (Compilation); scripts/kit.test.mjs checks they agree.
var TR_LIMITS = { columns: 9, rows: 12, head: 12, cell: 18, tape: 16, symbol: 8, group: 8, stack: 12, note: 22, output: 14, line: 32, action: 40, label: 20 };
var CLASS_REGION_ROOM = { l: 2, nl: 2, p: 4, npconp: 2, np: 6, npc: 6, conp: 6, pspace: 6, exptime: 6, expspace: 6, undecidable: 6 };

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
  var TREE = sc.kind === "tree" || sc.kind === "binary-tree";
  var GRAPH = sc.kind === "graph";
  var GROWTH = sc.kind === "growth";
  var CLASSES = sc.kind === "classes";
  var AUTOMATON = sc.kind === "automaton";
  var TRUTH = sc.kind === "truth-table";
  var TRACE = sc.kind === "trace";
  if (sc.kind !== "diagram" && sc.kind !== "array" && sc.kind !== "buckets" && !LINEAR && !TREE && !GRAPH && !GROWTH && !CLASSES && !AUTOMATON && !TRUTH && !TRACE) {
    add('"kind" must be "diagram", "array", "buckets", "stack", "queue", "tree", "binary-tree", "graph", "growth", "classes", "automaton", "truth-table" or "trace".');
  }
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
        if (!Array.isArray(step.hidden)) add(where + ': "hidden" must be an array of node or edge ids.');
        else
          step.hidden.forEach(function (id) {
            if (!nodeIds[id] && !edgeIds[id]) add(where + ': hidden refers to unknown node or edge "' + id + '".');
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

  if (TREE) {
    // Limits mirror the site's tree-layout.ts (TREE_*); scripts/kit.test.mjs checks they agree.
    var treeBinary = sc.kind === "binary-tree";
    var treeLimits = treeBinary ? { label: 3, nodes: 11, leaves: 0 } : { label: 6, nodes: 16, leaves: 7 };
    var treeById = {};
    var treeNodes = Array.isArray(sc.nodes) ? sc.nodes : [];
    if (!treeNodes.length) add('"nodes" must be a non-empty array. The first node is the root.');
    if (treeNodes.length > treeLimits.nodes) add("A " + sc.kind + " page has room for " + treeLimits.nodes + " nodes at most; draw the part that matters.");
    if (sc.strip !== undefined && (typeof sc.strip !== "string" || !sc.strip || sc.strip.length > 20)) add('"strip" must be a short title such as "Visited".');
    treeNodes.forEach(function (n, i) {
      var where = "nodes[" + i + "]";
      if (!n || typeof n.id !== "string" || !n.id) return add(where + ': "id" is required.');
      where += ' ("' + n.id + '")';
      if (treeById[n.id]) add(where + ": duplicate id.");
      treeById[n.id] = n;
      if (typeof n.label !== "string" || !n.label || n.label.length > treeLimits.label) {
        add(where + ': "label" must be 1 to ' + treeLimits.label + " characters (it is drawn inside the node).");
      }
      if (!Array.isArray(n.children)) add(where + ': "children" must be an array of node ids (use [] for a leaf).');
    });
    var treeParents = {};
    treeNodes.forEach(function (n) {
      if (!n || !Array.isArray(n.children)) return;
      var where = 'node "' + n.id + '"';
      if (treeBinary && n.children.length > 2) add(where + ": a binary tree node has at most two children, written [left, right].");
      n.children.forEach(function (child) {
        if (child === null) {
          if (!treeBinary) add(where + ': null is only for "binary-tree", to say a left or right side is empty.');
          return;
        }
        if (typeof child !== "string" || !treeById[child]) return add(where + ': child "' + child + '" is not a node id.');
        if (treeParents[child] !== undefined) add(where + ': child "' + child + '" already has the parent "' + treeParents[child] + '". In a tree every node has exactly one parent.');
        treeParents[child] = n.id;
      });
    });
    var treeRoot = treeNodes[0];
    if (treeRoot && treeParents[treeRoot.id] !== undefined) add("The first node is the root, so no node may list it as a child.");
    var treeReached = {};
    (function reach(id) {
      var node = treeById[id];
      if (!node || treeReached[id]) return;
      treeReached[id] = true;
      (Array.isArray(node.children) ? node.children : []).forEach(function (child) {
        if (typeof child === "string") reach(child);
      });
    })(treeRoot && treeRoot.id);
    treeNodes.forEach(function (n) {
      if (n && treeById[n.id] === n && !treeReached[n.id]) add('node "' + n.id + '" is not connected to the root (the first node).');
    });
    if (!treeBinary) {
      var treeLeaves = treeNodes.filter(function (n) {
        return n && Array.isArray(n.children) && n.children.length === 0;
      }).length;
      if (treeLeaves > treeLimits.leaves) add("A tree page has room for " + treeLimits.leaves + " leaves at most, but this one has " + treeLeaves + ".");
    }
    sc.steps.forEach(function (step, i) {
      var where = "steps[" + i + "]";
      if (!checkStepCommon(step, where)) return;
      Object.keys(step.marks || {}).forEach(function (id) {
        if (!treeById[id]) add(where + ': marks refers to unknown node "' + id + '".');
        if (MARKS.indexOf(step.marks[id]) < 0) add(where + ': mark for "' + id + '" must be one of ' + oneOf(MARKS) + ".");
      });
      if (step.hidden !== undefined) {
        if (!Array.isArray(step.hidden)) add(where + ': "hidden" must be an array of node ids.');
        else
          step.hidden.forEach(function (id) {
            if (!treeById[id]) add(where + ': hidden refers to unknown node "' + id + '".');
          });
      }
      if (step.visited !== undefined) {
        if (!Array.isArray(step.visited)) add(where + ': "visited" must be an array of node ids.');
        else
          step.visited.forEach(function (id, n) {
            if (!treeById[id]) add(where + ': visited refers to unknown node "' + id + '".');
            else if (step.visited.indexOf(id) !== n) add(where + ': visited lists "' + id + '" twice.');
          });
        if (step.visited.length && sc.strip === undefined) add(where + ': "visited" needs a top-level "strip" title, such as "strip": "Visited".');
      }
      if (step.badges !== undefined) {
        if (!step.badges || typeof step.badges !== "object" || Array.isArray(step.badges)) add(where + ': "badges" must be an object of node id to text.');
        else
          Object.keys(step.badges).forEach(function (id) {
            var text = step.badges[id];
            if (!treeById[id]) add(where + ': badges refers to unknown node "' + id + '".');
            if (typeof text !== "string" || !text || text.length > 8) add(where + ': the badge for "' + id + '" must be 1 to 8 characters.');
          });
      }
      if (step.labels !== undefined) {
        if (!step.labels || typeof step.labels !== "object" || Array.isArray(step.labels)) add(where + ': "labels" must be an object of node id to text.');
        else
          Object.keys(step.labels).forEach(function (id) {
            var text = step.labels[id];
            if (!treeById[id]) add(where + ': labels refers to unknown node "' + id + '".');
            if (typeof text !== "string" || !text || text.length > treeLimits.label) add(where + ': the label for "' + id + '" must be 1 to ' + treeLimits.label + " characters.");
          });
      }
    });
  }

  if (GRAPH) {
    // Limits mirror the site's graph-layout.ts (GRAPH_*); scripts/kit.test.mjs checks they agree.
    var graphById = {};
    var graphEdgeIds = {};
    var graphNodes = Array.isArray(sc.nodes) ? sc.nodes : [];
    var graphEdges = Array.isArray(sc.edges) ? sc.edges : [];
    if (!graphNodes.length) add('"nodes" must be a non-empty array.');
    if (graphNodes.length > 8) add("A graph page has room for 8 nodes at most; draw the part that matters.");
    if (graphEdges.length > 14) add("A graph page has room for 14 edges at most; draw the part that matters.");
    if (sc.strip !== undefined && (typeof sc.strip !== "string" || !sc.strip || sc.strip.length > 20)) add('"strip" must be a short title such as "Final, in order".');
    graphNodes.forEach(function (n, i) {
      var where = "nodes[" + i + "]";
      if (!n || typeof n.id !== "string" || !n.id) return add(where + ': "id" is required.');
      where += ' ("' + n.id + '")';
      if (graphById[n.id]) add(where + ": duplicate id.");
      graphById[n.id] = n;
      if (typeof n.label !== "string" || !n.label || n.label.length > 3) add(where + ': "label" must be 1 to 3 characters (it is drawn inside the node).');
      if (!isNum(n.x) || !isNum(n.y) || n.x < 8 || n.x > 92 || n.y < 12 || n.y > 88) add(where + ': "x" must be 8 to 92 and "y" 12 to 88 (percent of the stage).');
    });
    graphEdges.forEach(function (e, i) {
      var where = "edges[" + i + "]";
      if (!e || typeof e.from !== "string" || typeof e.to !== "string") return add(where + ': "from" and "to" must be node ids.');
      if (!graphById[e.from] || !graphById[e.to]) return add(where + ": names a node that does not exist.");
      if (e.from === e.to) add(where + ": an edge cannot join a node to itself.");
      var key = e.from + "-" + e.to;
      if (graphEdgeIds[key] || graphEdgeIds[e.to + "-" + e.from]) add(where + ': the edge "' + key + '" is listed twice.');
      graphEdgeIds[key] = true;
      if (e.weight !== undefined && (!isNum(e.weight) || e.weight < 0 || e.weight > 999)) add(where + ': "weight" must be a number from 0 to 999, or left out for an unweighted graph.');
    });
    sc.steps.forEach(function (step, i) {
      var where = "steps[" + i + "]";
      if (!checkStepCommon(step, where)) return;
      Object.keys(step.marks || {}).forEach(function (id) {
        if (!graphById[id]) add(where + ': marks refers to unknown node "' + id + '".');
        if (MARKS.indexOf(step.marks[id]) < 0) add(where + ': mark for "' + id + '" must be one of ' + oneOf(MARKS) + ".");
      });
      Object.keys(step.edgeMarks || {}).forEach(function (id) {
        if (!graphEdgeIds[id]) add(where + ': edgeMarks refers to unknown edge "' + id + '" (write it as "from-to", the way the edge is listed).');
        if (MARKS.indexOf(step.edgeMarks[id]) < 0) add(where + ': mark for edge "' + id + '" must be one of ' + oneOf(MARKS) + ".");
      });
      if (step.visited !== undefined) {
        if (!Array.isArray(step.visited)) add(where + ': "visited" must be an array of node ids.');
        else
          step.visited.forEach(function (id, n) {
            if (!graphById[id]) add(where + ': visited refers to unknown node "' + id + '".');
            else if (step.visited.indexOf(id) !== n) add(where + ': visited lists "' + id + '" twice.');
          });
        if (step.visited.length && sc.strip === undefined) add(where + ': "visited" needs a top-level "strip" title.');
      }
      if (step.badges !== undefined) {
        if (!step.badges || typeof step.badges !== "object" || Array.isArray(step.badges)) add(where + ': "badges" must be an object of node id to text.');
        else
          Object.keys(step.badges).forEach(function (id) {
            var text = step.badges[id];
            if (!graphById[id]) add(where + ': badges refers to unknown node "' + id + '".');
            if (typeof text !== "string" || !text || text.length > 8) add(where + ': the badge for "' + id + '" must be 1 to 8 characters.');
          });
      }
    });
  }

  if (GROWTH) {
    // Limits mirror the site's growth-layout.ts (GROWTH_*); scripts/kit.test.mjs checks they agree.
    var chart = sc.chart && typeof sc.chart === "object" && !Array.isArray(sc.chart) ? sc.chart : null;
    var curveIds = {};
    if (!chart) add('"chart" must be an object with "xLabel", "yLabel", "xMax", "yMax" and "curves".');
    else {
      ["xLabel", "yLabel"].forEach(function (key) {
        if (typeof chart[key] !== "string" || !chart[key] || chart[key].length > 30) add('chart.' + key + ' must be a short axis title (1 to 30 characters), such as "n (items)".');
      });
      ["xMax", "yMax"].forEach(function (key) {
        if (!isNum(chart[key]) || chart[key] <= 0) add("chart." + key + " must be a number above 0.");
      });
      var curves = Array.isArray(chart.curves) ? chart.curves : [];
      if (!curves.length) add('chart.curves must be a non-empty array.');
      if (curves.length > 8) add("A chart has room for 8 curves at most; keep the class of the code and one or two neighbors.");
      curves.forEach(function (c, i) {
        var where = "chart.curves[" + i + "]";
        if (!c || typeof c.id !== "string" || !c.id) return add(where + ': "id" is required.');
        where += ' ("' + c.id + '")';
        if (curveIds[c.id]) add(where + ": duplicate id.");
        curveIds[c.id] = true;
        if (typeof c.label !== "string" || !c.label || c.label.length > 12) add(where + ': "label" must be 1 to 12 characters, such as "n²" or "3n + 8".');
        if (!Array.isArray(c.terms) || !c.terms.length) return add(where + ': "terms" must be a non-empty array of { "fn", "coef" }.');
        c.terms.forEach(function (t, k) {
          if (!t || GROWTH_FUNCTIONS.indexOf(t.fn) < 0) add(where + ".terms[" + k + ']: "fn" must be one of ' + oneOf(GROWTH_FUNCTIONS.map(function (f) { return '"' + f + '"'; })) + ".");
          if (!t || !isNum(t.coef)) add(where + ".terms[" + k + ']: "coef" must be a number.');
        });
      });
    }
    sc.steps.forEach(function (step, i) {
      var where = "steps[" + i + "]";
      if (!checkStepCommon(step, where)) return;
      var pointIds = {};
      if (step.points !== undefined && !Array.isArray(step.points)) add(where + ': "points" must be an array.');
      var points = Array.isArray(step.points) ? step.points : [];
      if (points.length > 12) add(where + ": a chart has room for 12 points at most.");
      points.forEach(function (p, k) {
        var at = where + ".points[" + k + "]";
        if (!p || typeof p.id !== "string" || !p.id) return add(at + ': "id" is required.');
        if (pointIds[p.id] || curveIds[p.id]) add(at + ': id "' + p.id + '" must be unique across curves and points.');
        pointIds[p.id] = true;
        if (!isNum(p.n) || p.n < 0 || (chart && isNum(chart.xMax) && p.n > chart.xMax)) add(at + ': "n" must be a number from 0 to chart.xMax.');
        if (!isNum(p.cost) || p.cost < 0) add(at + ': "cost" must be a number of 0 or more (it is drawn at the top edge when above chart.yMax).');
      });
      Object.keys(step.marks || {}).forEach(function (id) {
        if (!curveIds[id] && !pointIds[id]) add(where + ': marks refers to unknown curve or point "' + id + '".');
        if (MARKS.indexOf(step.marks[id]) < 0) add(where + ': mark for "' + id + '" must be one of ' + oneOf(MARKS) + ".");
      });
      if (step.hidden !== undefined) {
        if (!Array.isArray(step.hidden)) add(where + ': "hidden" must be an array of curve or point ids.');
        else
          step.hidden.forEach(function (id) {
            if (!curveIds[id] && !pointIds[id]) add(where + ': hidden refers to unknown curve or point "' + id + '".');
          });
      }
      if (step.threshold !== undefined) {
        var th = step.threshold;
        if (!th || !isNum(th.n) || th.n < 0 || (chart && isNum(chart.xMax) && th.n > chart.xMax)) add(where + ': threshold.n must be a number from 0 to chart.xMax.');
        if (!th || typeof th.label !== "string" || !th.label || th.label.length > 12) add(where + ': threshold.label must be 1 to 12 characters, such as "n₀ = 8".');
      }
      if (step.grid !== undefined) {
        var g = step.grid;
        if (!g || typeof g !== "object" || Array.isArray(g)) return add(where + ': "grid" must be an object with "title" and "cells".');
        if (typeof g.title !== "string" || !g.title || g.title.length > 60) add(where + ': grid.title must be 1 to 60 characters, such as "n = 8: 28 comparisons".');
        if (g.cols !== undefined && (!isInt(g.cols) || g.cols < 1 || g.cols > 16)) add(where + ": grid.cols must be a whole number from 1 to 16.");
        if (!Array.isArray(g.cells)) return add(where + ': grid.cells must be an array (empty when the run is too big to draw).');
        if (g.cells.length > 64) add(where + ": a grid has room for 64 cells at most; for a bigger run, leave cells empty and say the count in the title.");
        g.cells.forEach(function (cell, k) {
          var at = where + ".grid.cells[" + k + "]";
          if (!cell || typeof cell !== "object" || Array.isArray(cell)) return add(at + " must be an object (use {} for an empty cell).");
          if (cell.label !== undefined && (typeof cell.label !== "string" || !cell.label || cell.label.length > 4)) add(at + ': "label" must be 1 to 4 characters.');
          if (cell.mark !== undefined && MARKS.indexOf(cell.mark) < 0) add(at + ': "mark" must be one of ' + oneOf(MARKS) + ".");
        });
      }
    });
  }

  if (CLASSES) {
    // Limits mirror the site's class-map-layout.ts (CLASS_MAP_*); scripts/kit.test.mjs checks they agree.
    var classKnown = {};
    CLASS_IDS.forEach(function (id) {
      classKnown[id] = "class";
    });
    var problems = Array.isArray(sc.problems) ? sc.problems : [];
    var regionUse = {};
    if (!problems.length) add('"problems" must be a non-empty array of { "id", "label", "region" }.');
    problems.forEach(function (p, i) {
      var where = "problems[" + i + "]";
      if (!p || typeof p.id !== "string" || !p.id) return add(where + ': "id" is required.');
      where += ' ("' + p.id + '")';
      if (classKnown[p.id]) add(where + ": duplicate id (problem ids must differ from each other and from the class ids " + oneOf(CLASS_IDS) + ").");
      classKnown[p.id] = "problem";
      if (typeof p.label !== "string" || !p.label || p.label.length > 8) add(where + ': "label" must be 1 to 8 characters (it is drawn on a chip).');
      if (!CLASS_REGION_ROOM[p.region]) return add(where + ': "region" must be one of ' + oneOf(Object.keys(CLASS_REGION_ROOM)) + ".");
      regionUse[p.region] = (regionUse[p.region] || 0) + 1;
      if (regionUse[p.region] === CLASS_REGION_ROOM[p.region] + 1) add('The region "' + p.region + '" has room for ' + CLASS_REGION_ROOM[p.region] + " problems at most.");
    });
    sc.steps.forEach(function (step, i) {
      var where = "steps[" + i + "]";
      if (!checkStepCommon(step, where)) return;
      Object.keys(step.marks || {}).forEach(function (id) {
        if (!classKnown[id]) add(where + ': marks refers to unknown class or problem "' + id + '".');
        if (MARKS.indexOf(step.marks[id]) < 0) add(where + ': mark for "' + id + '" must be one of ' + oneOf(MARKS) + ".");
      });
      if (step.hidden !== undefined) {
        if (!Array.isArray(step.hidden)) add(where + ': "hidden" must be an array of class or problem ids.');
        else
          step.hidden.forEach(function (id) {
            if (!classKnown[id]) add(where + ': hidden refers to unknown class or problem "' + id + '".');
          });
      }
      if (step.arrows !== undefined) {
        if (!Array.isArray(step.arrows)) return add(where + ': "arrows" must be an array of { "from", "to" }.');
        if (step.arrows.length > 6) add(where + ": a map has room for 6 arrows at most.");
        step.arrows.forEach(function (a, k) {
          var at = where + ".arrows[" + k + "]";
          if (!a || classKnown[a.from] !== "problem" || classKnown[a.to] !== "problem") return add(at + ': "from" and "to" must be problem ids.');
          if (a.from === a.to) add(at + ": an arrow cannot point at its own problem.");
          if (a.mark !== undefined && MARKS.indexOf(a.mark) < 0) add(at + ': "mark" must be one of ' + oneOf(MARKS) + ".");
        });
      }
    });
  }

  if (AUTOMATON) {
    // Limits mirror the site's automaton-layout.ts (AUTOMATON_*); scripts/kit.test.mjs checks they agree.
    var faStates = Array.isArray(sc.states) ? sc.states : [];
    var faTransitions = Array.isArray(sc.transitions) ? sc.transitions : [];
    var faById = {};
    var faEdges = {};
    var SIDES = ["above", "below", "left", "right"];
    if (sc.states !== undefined && !Array.isArray(sc.states)) add('"states" must be an array (empty for a page that only shows strings on a tape).');
    if (faStates.length > 12) add("An automaton page has room for 12 states at most; draw the part that matters.");
    if (faTransitions.length > 22) add("An automaton page has room for 22 transitions at most; put every symbol between two states on one arrow.");
    faStates.forEach(function (s, i) {
      var where = "states[" + i + "]";
      if (!s || typeof s.id !== "string" || !/^[A-Za-z0-9_]+$/.test(s.id)) return add(where + ': "id" is required: letters, digits and underscores.');
      where += ' ("' + s.id + '")';
      if (faById[s.id]) add(where + ": duplicate id.");
      faById[s.id] = s;
      if (typeof s.label !== "string" || !s.label || s.label.length > 4) add(where + ': "label" must be 1 to 4 characters (it is drawn inside the state).');
      if (!isNum(s.x) || !isNum(s.y) || s.x < 9 || s.x > 94 || s.y < 14 || s.y > 86) add(where + ': "x" must be 9 to 94 and "y" 14 to 86 (percent of the stage).');
      if (s.accept !== undefined && typeof s.accept !== "boolean") add(where + ': "accept" must be true or false.');
      if (s.start !== undefined && typeof s.start !== "boolean") add(where + ': "start" must be true or false.');
      if (s.badge !== undefined && SIDES.indexOf(s.badge) < 0) add(where + ': "badge" must be one of ' + oneOf(SIDES) + ".");
    });
    faTransitions.forEach(function (t, i) {
      var where = "transitions[" + i + "]";
      if (!t || typeof t.from !== "string" || typeof t.to !== "string") return add(where + ': "from" and "to" must be state ids.');
      if (!faById[t.from] || !faById[t.to]) return add(where + ": names a state that does not exist.");
      var key = t.from + ">" + t.to;
      if (faEdges[key]) add(where + ': the arrow "' + key + '" is listed twice: put every symbol on one arrow ("a, b").');
      faEdges[key] = t;
      if (typeof t.label !== "string" || !t.label || t.label.length > 7) add(where + ': "label" must be 1 to 7 characters, such as "a", "0, 1" or "ε".');
      if (t.bend !== undefined && (!isNum(t.bend) || Math.abs(t.bend) > 45)) add(where + ': "bend" must be a number from -45 to 45.');
      if (t.loop !== undefined && (t.from !== t.to || SIDES.indexOf(t.loop) < 0)) add(where + ': "loop" is only for an arrow from a state to itself, and must be one of ' + oneOf(SIDES) + ".");
    });
    sc.steps.forEach(function (step, i) {
      var where = "steps[" + i + "]";
      if (!checkStepCommon(step, where)) return;
      Object.keys(step.marks || {}).forEach(function (id) {
        if (!faById[id]) add(where + ': marks refers to unknown state "' + id + '".');
        if (MARKS.indexOf(step.marks[id]) < 0) add(where + ': mark for "' + id + '" must be one of ' + oneOf(MARKS) + ".");
      });
      Object.keys(step.edgeMarks || {}).forEach(function (id) {
        if (!faEdges[id]) add(where + ': edgeMarks refers to unknown transition "' + id + '" (write it as "from>to").');
        if (MARKS.indexOf(step.edgeMarks[id]) < 0) add(where + ': mark for transition "' + id + '" must be one of ' + oneOf(MARKS) + ".");
      });
      if (step.hidden !== undefined) {
        if (!Array.isArray(step.hidden)) add(where + ': "hidden" must be an array of state ids and "from>to" transitions.');
        else
          step.hidden.forEach(function (id) {
            if (!faById[id] && !faEdges[id]) add(where + ': hidden refers to "' + id + '", which is not a state or a transition.');
          });
      }
      if (step.badges !== undefined) {
        if (!step.badges || typeof step.badges !== "object" || Array.isArray(step.badges)) add(where + ': "badges" must be an object of state id to text.');
        else
          Object.keys(step.badges).forEach(function (id) {
            var text = step.badges[id];
            if (!faById[id]) add(where + ': badges refers to unknown state "' + id + '".');
            if (typeof text !== "string" || !text || text.length > 10) add(where + ': the badge for "' + id + '" must be 1 to 10 characters.');
          });
      }
      var tape = step.tape;
      if (tape !== undefined) {
        if (!tape || typeof tape !== "object" || !Array.isArray(tape.cells)) return add(where + ': "tape" must be an object with "cells", an array of symbols.');
        if (tape.cells.length > 16) add(where + ": the tape has room for 16 cells at most.");
        tape.cells.forEach(function (cell, n) {
          if (typeof cell !== "string" || !cell || cell.length > 3) add(where + ": tape cell " + n + " must be 1 to 3 characters.");
        });
        if (tape.label !== undefined && (typeof tape.label !== "string" || tape.label.length > 12)) add(where + ': the tape "label" must be a short word such as "Input".');
        if (tape.head !== undefined && (!isInt(tape.head) || tape.head < 0 || tape.head > tape.cells.length)) add(where + ': "head" must be a cell index, or the number of cells once everything is read.');
        Object.keys(tape.marks || {}).forEach(function (key) {
          var n = Number(key);
          if (!isInt(n) || n < 0 || n >= tape.cells.length) add(where + ": the tape marks a cell " + key + " that does not exist.");
          if (MARKS.indexOf(tape.marks[key]) < 0) add(where + ": mark for tape cell " + key + " must be one of " + oneOf(MARKS) + ".");
        });
        (Array.isArray(tape.groups) ? tape.groups : []).forEach(function (g, n) {
          if (!g || !isInt(g.from) || !isInt(g.to) || g.from < 0 || g.to < g.from || g.to >= tape.cells.length) add(where + ": tape group " + n + ' must cover cells "from" to "to" that exist.');
          if (!g || typeof g.label !== "string" || !g.label || g.label.length > 8) add(where + ": tape group " + n + ' needs a "label" of 1 to 8 characters, such as "x".');
          if (g && g.mark !== undefined && MARKS.indexOf(g.mark) < 0) add(where + ": the mark of tape group " + n + " must be one of " + oneOf(MARKS) + ".");
        });
      }
      if (step.result !== undefined) {
        if (!step.result || typeof step.result.accepted !== "boolean") add(where + ': "result" must be { "accepted": true or false }, with an optional "text".');
        else if (step.result.text !== undefined && (typeof step.result.text !== "string" || !step.result.text || step.result.text.length > 20)) add(where + ': the result "text" must be a short phrase such as "Not in L".');
      }
      var stack = step.stack;
      if (stack !== undefined) {
        if (!stack || typeof stack !== "object" || !Array.isArray(stack.cells)) add(where + ': "stack" must be an object with "cells", bottom first.');
        else {
          if (stack.cells.length > 8) add(where + ": the stack has room for 8 cells at most.");
          stack.cells.forEach(function (cell, n) {
            if (typeof cell !== "string" || !cell || cell.length > 3) add(where + ": stack cell " + n + " must be 1 to 3 characters.");
          });
          if (stack.label !== undefined && (typeof stack.label !== "string" || !stack.label || stack.label.length > 12)) add(where + ': the stack "label" must be a short word such as "Stack".');
          Object.keys(stack.marks || {}).forEach(function (key) {
            var n = Number(key);
            if (!isInt(n) || n < 0 || n >= stack.cells.length) add(where + ": the stack marks a cell " + key + " that does not exist (0 is the bottom).");
            if (MARKS.indexOf(stack.marks[key]) < 0) add(where + ": mark for stack cell " + key + " must be one of " + oneOf(MARKS) + ".");
          });
        }
      }
      var chart = step.chart;
      if (chart !== undefined) {
        if (!chart || typeof chart !== "object" || !Array.isArray(chart.word) || !Array.isArray(chart.rows)) add(where + ': "chart" must be an object with "word" (the symbols) and "rows".');
        else {
          var cn = chart.word.length;
          if (cn < 1 || cn > 8) add(where + ': the chart\'s "word" must have 1 to 8 symbols.');
          chart.word.forEach(function (cell, n) {
            if (typeof cell !== "string" || !cell || cell.length > 3) add(where + ": chart symbol " + n + " must be 1 to 3 characters.");
          });
          if (chart.label !== undefined && (typeof chart.label !== "string" || !chart.label || chart.label.length > 12)) add(where + ': the chart "label" must be a short word such as "Table".');
          if (chart.rows.length > cn) add(where + ": the chart has " + cn + " rows at most, one per substring length.");
          chart.rows.forEach(function (row, r) {
            if (!Array.isArray(row) || row.length !== cn - r) return add(where + ": chart row " + (r + 1) + " must have " + (cn - r) + " cells (null for one not filled yet).");
            row.forEach(function (cell, n) {
              if (cell !== null && (typeof cell !== "string" || cell.length > 7)) add(where + ": chart row " + (r + 1) + " cell " + n + ' must be null, "" (filled with nothing) or at most 7 characters.');
            });
          });
          Object.keys(chart.marks || {}).forEach(function (key) {
            var parts = key.split(":");
            var len = Number(parts[0]);
            var start = Number(parts[1]);
            var row = chart.rows[len - 1];
            if (parts.length !== 2 || !isInt(len) || !isInt(start) || !Array.isArray(row) || start < 0 || start >= row.length) add(where + ': the chart marks a cell "' + key + '" that does not exist (write it as "length:start").');
            if (MARKS.indexOf(chart.marks[key]) < 0) add(where + ': mark for chart cell "' + key + '" must be one of ' + oneOf(MARKS) + ".");
          });
        }
      }
      if (!faStates.length && !step.tape && !step.chart) add(where + ": a page without states must show a tape or a chart in every step.");
    });
  }

  if (TRUTH) {
    var ttColumns = Array.isArray(sc.columns) ? sc.columns : [];
    var ttIds = {};
    var ttRows = sc.rows;
    if (!Array.isArray(sc.columns) || ttColumns.length === 0) add('"columns" must be a non-empty array.');
    if (ttColumns.length > TT_LIMITS.columns) add("A truth table has room for " + TT_LIMITS.columns + " columns at most; drop inner parts and keep the whole formula.");
    if (!isInt(ttRows) || ttRows < 1 || ttRows > TT_LIMITS.rows) add('"rows" must be a whole number from 1 to ' + TT_LIMITS.rows + " (four variables).");
    if (sc.noteLabel !== undefined && (typeof sc.noteLabel !== "string" || !sc.noteLabel || sc.noteLabel.length > TT_LIMITS.label)) add('"noteLabel" must be 1 to ' + TT_LIMITS.label + " characters, such as \"Clause\".");
    ttColumns.forEach(function (c, i) {
      var where = "columns[" + i + "]";
      if (!c || typeof c.id !== "string" || !/^[A-Za-z0-9_-]+$/.test(c.id)) return add(where + ': "id" is required: letters, digits, _ and -.');
      where += ' ("' + c.id + '")';
      if (ttIds[c.id]) add(where + ": duplicate id.");
      ttIds[c.id] = true;
      if (typeof c.label !== "string" || !c.label || c.label.length > TT_LIMITS.label) add(where + ': "label" must be 1 to ' + TT_LIMITS.label + " characters, such as \"p → q\".");
      if (c.input !== undefined && typeof c.input !== "boolean") add(where + ': "input" must be true or false.');
    });
    var ttRowOk = function (key) {
      var n = Number(key);
      return isInt(n) && n >= 0 && n < ttRows;
    };
    sc.steps.forEach(function (step, i) {
      var where = "steps[" + i + "]";
      if (!checkStepCommon(step, where)) return;
      if (!Array.isArray(step.values) || step.values.length !== ttRows) {
        add(where + ': "values" must list all ' + ttRows + " rows, each with one cell per column (null for a blank cell).");
      } else {
        step.values.forEach(function (row, r) {
          if (!Array.isArray(row) || row.length !== ttColumns.length) return add(where + ": row " + r + " must have " + ttColumns.length + " cells.");
          row.forEach(function (cell, c) {
            if (cell !== null && typeof cell !== "boolean" && (typeof cell !== "string" || cell.length > TT_LIMITS.cell)) add(where + ": row " + r + " cell " + c + " must be true, false, null or a text of at most " + TT_LIMITS.cell + " characters.");
          });
        });
      }
      Object.keys(step.rowMarks || {}).forEach(function (key) {
        if (!ttRowOk(key)) add(where + ": rowMarks refers to row " + key + ", which does not exist (rows count from 0).");
        if (MARKS.indexOf(step.rowMarks[key]) < 0) add(where + ": mark for row " + key + " must be one of " + oneOf(MARKS) + ".");
      });
      Object.keys(step.cellMarks || {}).forEach(function (key) {
        var at = key.indexOf(":");
        if (at < 0 || !ttRowOk(key.slice(0, at)) || !ttIds[key.slice(at + 1)]) add(where + ': cellMarks refers to "' + key + '", which is not a cell (write it as "row:columnId").');
        if (MARKS.indexOf(step.cellMarks[key]) < 0) add(where + ': mark for cell "' + key + '" must be one of ' + oneOf(MARKS) + ".");
      });
      Object.keys(step.columnMarks || {}).forEach(function (id) {
        if (!ttIds[id]) add(where + ': columnMarks refers to unknown column "' + id + '".');
        if (MARKS.indexOf(step.columnMarks[id]) < 0) add(where + ': mark for column "' + id + '" must be one of ' + oneOf(MARKS) + ".");
      });
      if (step.hiddenColumns !== undefined && (!Array.isArray(step.hiddenColumns) || step.hiddenColumns.some(function (id) { return !ttIds[id]; }))) add(where + ': "hiddenColumns" must list column ids.');
      if (step.hiddenRows !== undefined && (!Array.isArray(step.hiddenRows) || step.hiddenRows.some(function (r) { return !ttRowOk(r); }))) add(where + ': "hiddenRows" must list row numbers (from 0).');
      Object.keys(step.notes || {}).forEach(function (key) {
        if (sc.noteLabel === undefined) return add(where + ': "notes" need a "noteLabel" at the top level, the title of their column.');
        if (!ttRowOk(key)) add(where + ": notes refers to row " + key + ", which does not exist.");
        var note = step.notes[key];
        if (typeof note !== "string" || note.length > TT_LIMITS.note) add(where + ": the note on row " + key + " must be a text of at most " + TT_LIMITS.note + " characters.");
      });
      if (step.verdict !== undefined && (!step.verdict || typeof step.verdict.holds !== "boolean" || typeof step.verdict.text !== "string" || !step.verdict.text.trim())) add(where + ': "verdict" must be { "holds": true or false, "text": "the answer in words" }.');
    });
  }

  if (TRACE) {
    var trParts = 0;
    var trShortText = function (value, max) {
      return typeof value === "string" && value.length >= 1 && value.length <= max;
    };
    ["stack", "input", "output"].forEach(function (name) {
      var p = sc[name];
      if (p === undefined) return;
      trParts++;
      if (!p || typeof p !== "object" || !trShortText(p.label, TR_LIMITS.label)) add('"' + name + '" must be { "label": "a title of 1 to ' + TR_LIMITS.label + ' characters" }.');
      if (name === "stack" && p && p.vertical !== undefined && typeof p.vertical !== "boolean") add('"stack.vertical" must be true or false.');
      if (name === "output" && p && p.start !== undefined && (!isInt(p.start) || p.start < 0)) add('"output.start" must be a whole number: the number of the first line.');
    });
    var trRows = {};
    var trColumns = {};
    var trRowList = [];
    var trColumnList = [];
    if (sc.table !== undefined) {
      trParts++;
      var tt = sc.table;
      if (!tt || typeof tt !== "object" || !Array.isArray(tt.columns) || !Array.isArray(tt.rows)) add('"table" must be an object with "columns" and "rows", each a list of { "id", "label" }.');
      else {
        if (tt.columns.length < 1 || tt.columns.length > TR_LIMITS.columns) add('"table" must have 1 to ' + TR_LIMITS.columns + " columns, not counting the row titles.");
        if (tt.rows.length < 1 || tt.rows.length > TR_LIMITS.rows) add('"table" must have 1 to ' + TR_LIMITS.rows + " rows.");
        [["columns", tt.columns, trColumns, trColumnList], ["rows", tt.rows, trRows, trRowList]].forEach(function (entry) {
          entry[1].forEach(function (h, i) {
            var where = "table." + entry[0] + "[" + i + "]";
            if (!h || typeof h.id !== "string" || !/^[A-Za-z0-9_-]+$/.test(h.id)) return add(where + ': "id" is required: letters, digits, _ and -.');
            if (entry[2][h.id]) add(where + ': duplicate id "' + h.id + '".');
            entry[2][h.id] = true;
            entry[3].push(h.id);
            if (!trShortText(h.label, TR_LIMITS.head)) add(where + ': "label" must be 1 to ' + TR_LIMITS.head + ' characters, such as "id" or "FOLLOW".');
          });
        });
        if (tt.label !== undefined && !trShortText(tt.label, TR_LIMITS.label)) add('"table.label" must be 1 to ' + TR_LIMITS.label + " characters.");
        if (tt.corner !== undefined && (typeof tt.corner !== "string" || tt.corner.length > TR_LIMITS.label)) add('"table.corner" must be at most ' + TR_LIMITS.label + " characters.");
      }
    }
    if (!trParts) add('A trace needs at least one part at the top level: "stack", "input", "table" or "output".');
    var trMarks = function (marks, ok, what, where) {
      if (marks === undefined) return;
      if (!marks || typeof marks !== "object") return add(where + ": " + what + " marks must be an object.");
      Object.keys(marks).forEach(function (key) {
        if (!ok(key)) add(where + ": " + what + ' "' + key + '" does not exist.');
        if (MARKS.indexOf(marks[key]) < 0) add(where + ": mark for " + what + ' "' + key + '" must be one of ' + oneOf(MARKS) + ".");
      });
    };
    var trIndex = function (length) {
      return function (key) {
        var n = Number(key);
        return isInt(n) && n >= 0 && n < length;
      };
    };
    sc.steps.forEach(function (step, i) {
      var where = "steps[" + i + "]";
      if (!checkStepCommon(step, where)) return;
      ["stack", "input", "table", "output"].forEach(function (name) {
        if (step[name] !== undefined && sc[name] === undefined) add(where + ': has a "' + name + '", but the top level declares none.');
        if (step[name] === undefined && sc[name] !== undefined) add(where + ': the page has a "' + name + '", so every step must say what is in it.');
      });
      var s = step.stack;
      if (s !== undefined && sc.stack !== undefined) {
        if (!s || !Array.isArray(s.cells)) add(where + ': "stack" must be { "cells": [{ "text": "E" }, ...] }, bottom first.');
        else {
          if (s.cells.length > TR_LIMITS.stack) add(where + ": the stack has room for " + TR_LIMITS.stack + " cells at most.");
          s.cells.forEach(function (cell, n) {
            if (!cell || !trShortText(cell.text, TR_LIMITS.symbol)) add(where + ": stack cell " + n + ' needs a "text" of 1 to ' + TR_LIMITS.symbol + " characters.");
            else if (cell.note !== undefined && !trShortText(cell.note, TR_LIMITS.note)) add(where + ": the note on stack cell " + n + " must be 1 to " + TR_LIMITS.note + " characters.");
          });
          trMarks(s.marks, trIndex(s.cells.length), "stack cell", where);
        }
      }
      var input = step.input;
      if (input !== undefined && sc.input !== undefined) {
        if (!input || !Array.isArray(input.cells)) add(where + ': "input" must be { "cells": [...], "head": n }.');
        else {
          if (input.cells.length > TR_LIMITS.tape) add(where + ": the input has room for " + TR_LIMITS.tape + " cells at most.");
          input.cells.forEach(function (cell, n) {
            if (!trShortText(cell, TR_LIMITS.symbol)) add(where + ": input cell " + n + " must be 1 to " + TR_LIMITS.symbol + " characters.");
          });
          if (input.head !== undefined && (!isInt(input.head) || input.head < 0 || input.head > input.cells.length)) add(where + ': "head" must be 0 to ' + input.cells.length + " (the number of cells means all of it has been read).");
          trMarks(input.marks, trIndex(input.cells.length), "input cell", where);
          (input.groups || []).forEach(function (g, n) {
            if (!g || !isInt(g.from) || !isInt(g.to) || g.from < 0 || g.to < g.from || g.to >= input.cells.length) add(where + ": input group " + n + ' must cover cells that exist, "from" to "to" inclusive.');
            else if (!trShortText(g.label, TR_LIMITS.group)) add(where + ": input group " + n + ' needs a "label" of 1 to ' + TR_LIMITS.group + " characters.");
            if (g && g.mark !== undefined && MARKS.indexOf(g.mark) < 0) add(where + ": mark for input group " + n + " must be one of " + oneOf(MARKS) + ".");
          });
        }
      }
      var t = step.table;
      if (t !== undefined && sc.table && Array.isArray(sc.table.rows) && Array.isArray(sc.table.columns)) {
        if (!t || !Array.isArray(t.values) || t.values.length !== sc.table.rows.length) add(where + ': "table.values" must list all ' + sc.table.rows.length + " rows, each with one cell per column (null for one not filled yet).");
        else {
          t.values.forEach(function (row, r) {
            if (!Array.isArray(row) || row.length !== sc.table.columns.length) return add(where + ": table row " + r + " must have " + sc.table.columns.length + " cells.");
            row.forEach(function (cell, c) {
              if (cell !== null && (typeof cell !== "string" || cell.length > TR_LIMITS.cell)) add(where + ": table row " + r + " cell " + c + " must be null or a text of at most " + TR_LIMITS.cell + " characters.");
            });
          });
        }
        if (t) {
          trMarks(t.rowMarks, function (key) { return !!trRows[key]; }, "row", where);
          trMarks(t.columnMarks, function (key) { return !!trColumns[key]; }, "column", where);
          trMarks(t.cellMarks, function (key) {
            var at = key.indexOf(":");
            return at > 0 && !!trRows[key.slice(0, at)] && !!trColumns[key.slice(at + 1)];
          }, 'cell (write it as "rowId:columnId")', where);
        }
      }
      var o = step.output;
      if (o !== undefined && sc.output !== undefined) {
        if (!o || !Array.isArray(o.lines)) add(where + ': "output" must be { "lines": [...] }.');
        else {
          if (o.lines.length > TR_LIMITS.output) add(where + ": the output has room for " + TR_LIMITS.output + " lines at most.");
          o.lines.forEach(function (line, n) {
            if (!trShortText(line, TR_LIMITS.line)) add(where + ": output line " + n + " must be 1 to " + TR_LIMITS.line + " characters.");
          });
          trMarks(o.marks, trIndex(o.lines.length), "output line", where);
        }
      }
      if (step.action !== undefined) {
        if (!step.action || !trShortText(step.action.text, TR_LIMITS.action)) add(where + ': "action" must be { "text": "1 to ' + TR_LIMITS.action + ' characters" }.');
        else if (step.action.mark !== undefined && MARKS.indexOf(step.action.mark) < 0) add(where + ': the action\'s mark must be one of ' + oneOf(MARKS) + ".");
      }
      if (step.verdict !== undefined && (!step.verdict || typeof step.verdict.holds !== "boolean" || typeof step.verdict.text !== "string" || !step.verdict.text.trim())) add(where + ': "verdict" must be { "holds": true or false, "text": "the answer in words" }.');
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
