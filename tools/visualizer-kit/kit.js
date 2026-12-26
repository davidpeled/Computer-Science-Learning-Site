/*
 * Player and renderers for standalone concept visualizations.
 * Vanilla JS, no dependencies. Mirrors the site's visualization engine:
 *   scenario (timeline of steps) -> player (play / pause / step / scrub / speed) -> renderer
 * `validateScenario` (validate.cjs) and the site's geometry files (geometry.ts, the layouts) are inlined above this file by the build.
 */

var EASE = "cubic-bezier(0.77, 0, 0.175, 1)";
var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function $(selector, root) {
  return (root || document).querySelector(selector);
}
function el(tag, className, text) {
  var node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}
function svg(tag, attrs) {
  var node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (var key in attrs) node.setAttribute(key, attrs[key]);
  return node;
}
function esc(text) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}
function setMark(node, mark, prefix) {
  MARKS.forEach(function (m) {
    node.classList.remove(prefix + m);
  });
  if (mark) node.classList.add(prefix + mark);
}

/* ───────────────────────────── Theme ───────────────────────────── */

function initTheme() {
  var button = $('[data-kit="theme"]');
  if (!button) return;
  button.addEventListener("click", function () {
    var next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("kit-theme", next);
    } catch (e) {
      /* storage can be blocked; the choice still applies for this visit */
    }
  });
}

/* ──────────────────────────── Code blocks ───────────────────────── */

var KEYWORDS = {};
(
  "abstract as async await break case catch class const constructor continue default delete do else enum export extends " +
  "false final finally for foreach from function get if implements import in instanceof interface let namespace new null of " +
  "override package private protected public readonly record return self set static struct super switch this throw throws " +
  "true try type typeof undefined using var virtual void while yield def elif lambda None True False pass raise not and or is " +
  "func go defer chan map range"
)
  .split(" ")
  .forEach(function (word) {
    KEYWORDS[word] = true;
  });

function highlightLine(line, lang) {
  var re =
    lang === "python"
      ? /(#.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)/g
      : /(\/\/.*$|\/\*.*?\*\/)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)/g;
  var out = "";
  var last = 0;
  var m;
  while ((m = re.exec(line))) {
    out += esc(line.slice(last, m.index));
    var text = m[0];
    if (m[1]) out += '<span class="tok-c">' + esc(text) + "</span>";
    else if (m[2]) out += '<span class="tok-s">' + esc(text) + "</span>";
    else if (m[3]) out += '<span class="tok-n">' + esc(text) + "</span>";
    else if (KEYWORDS[text]) out += '<span class="tok-k">' + esc(text) + "</span>";
    else if (line.charAt(re.lastIndex) === "(") out += '<span class="tok-f">' + esc(text) + "</span>";
    else if (/^[A-Z]/.test(text)) out += '<span class="tok-t">' + esc(text) + "</span>";
    else out += esc(text);
    last = re.lastIndex;
  }
  return out + esc(line.slice(last));
}

/**
 * An element with data-kit="code" (a script tag of type text/plain, so code needs no escaping; attributes:
 * id, data-lang, data-label) becomes a framed, highlighted block with numbered lines (data-line) and a copy
 * button. A pre element works too, but then you must escape < and & yourself.
 * NOTE: never write a closing script tag inside this file: it is inlined into an HTML script element.
 */
function initCodeBlocks() {
  var sources = document.querySelectorAll('[data-kit="code"]');
  Array.prototype.forEach.call(sources, function (source) {
    var raw = source.textContent.replace(/^\n/, "").replace(/\s+$/, "");
    var lang = source.getAttribute("data-lang") || "typescript";
    var frame = el("div", "kit-code");
    if (source.id) frame.id = source.id;

    var head = el("div", "kit-code-head");
    head.appendChild(el("span", "kit-code-label", source.getAttribute("data-label") || lang));
    var copy = el("button", "kit-btn", "Copy");
    copy.type = "button";
    var timer;
    copy.addEventListener("click", function () {
      var done = function () {
        copy.textContent = "Copied";
        clearTimeout(timer);
        timer = setTimeout(function () {
          copy.textContent = "Copy";
        }, 1600);
      };
      if (navigator.clipboard) navigator.clipboard.writeText(raw).then(done, function () {});
    });
    head.appendChild(copy);

    var pre = el("pre");
    var code = el("code");
    code.innerHTML = raw
      .split("\n")
      .map(function (line, i) {
        return '<span class="line" data-line="' + (i + 1) + '">' + (highlightLine(line, lang) || " ") + "</span>";
      })
      .join("\n");
    pre.appendChild(code);
    frame.appendChild(head);
    frame.appendChild(pre);
    source.parentNode.replaceChild(frame, source);
  });
}

/* ───────────────────────── Diagram renderer ─────────────────────── */

/* endpoints() and restPoint() come from libs/visualization/src/diagram/geometry.ts: the build inlines it above this file. */

function createDiagram(stage, sc) {
  stage.classList.add("kit-diagram");
  var layer = svg("svg", { class: "kit-edges", "aria-hidden": "true" });
  stage.appendChild(layer);
  var nodes = {};
  var edges = {};

  sc.nodes.forEach(function (n) {
    var pos = el("div", "kit-node-pos");
    pos.style.left = n.x + "%";
    pos.style.top = n.y + "%";
    var box = el("div", "kit-node kind-" + n.kind);
    if (n.kind === "interface") box.appendChild(el("p", "kit-node-tag", "interface"));
    box.appendChild(el("p", "kit-node-label", n.label));
    if (n.members && n.members.length) {
      var list = el("ul", "kit-node-members");
      n.members.forEach(function (member) {
        list.appendChild(el("li", null, member));
      });
      box.appendChild(list);
    }
    pos.appendChild(box);
    stage.appendChild(pos);
    nodes[n.id] = { pos: pos, box: box };
  });

  (sc.edges || []).forEach(function (e) {
    var g = svg("g", { class: "kit-edge kind-" + e.kind });
    var line = svg("line", {});
    var head = svg("path", { class: "kit-head" });
    g.appendChild(line);
    g.appendChild(head);
    var text = null;
    if (e.label) {
      text = svg("text", { "text-anchor": "middle" });
      text.textContent = e.label;
      g.appendChild(text);
    }
    layer.appendChild(g);
    edges[e.id] = { data: e, g: g, line: line, head: head, text: text };
  });

  var pill = el("div", "kit-pill");
  stage.appendChild(pill);
  var lastStep = sc.steps[0];

  function measure() {
    var origin = stage.getBoundingClientRect();
    var boxes = {};
    for (var id in nodes) {
      var r = nodes[id].pos.getBoundingClientRect();
      boxes[id] = { cx: r.left - origin.left + r.width / 2, cy: r.top - origin.top + r.height / 2, hw: r.width / 2, hh: r.height / 2 };
    }
    return boxes;
  }

  function update(step, ms) {
    lastStep = step;
    var hidden = {};
    (step.hidden || []).forEach(function (id) {
      hidden[id] = true;
    });
    var marks = step.marks || {};
    var duration = ms + "ms";

    for (var id in nodes) {
      var n = nodes[id];
      n.box.style.transitionDuration = duration;
      n.box.classList.toggle("is-hidden", !!hidden[id]);
      setMark(n.box, marks[id], "mark-");
    }

    var boxes = measure();
    for (var eid in edges) {
      var ed = edges[eid];
      var pts = endpoints(ed.data, boxes, false);
      if (!pts) continue;
      var angle = Math.atan2(pts.y2 - pts.y1, pts.x2 - pts.x1);
      var L = 10;
      var W = 5;
      var baseX = pts.x2 - Math.cos(angle) * L;
      var baseY = pts.y2 - Math.sin(angle) * L;
      ed.line.setAttribute("x1", pts.x1);
      ed.line.setAttribute("y1", pts.y1);
      ed.line.setAttribute("x2", baseX);
      ed.line.setAttribute("y2", baseY);
      ed.head.setAttribute(
        "d",
        "M" + pts.x2 + " " + pts.y2 + " L" + (baseX - Math.sin(angle) * W) + " " + (baseY + Math.cos(angle) * W) +
          " L" + (baseX + Math.sin(angle) * W) + " " + (baseY - Math.cos(angle) * W) + " Z",
      );
      if (ed.text) {
        ed.text.setAttribute("x", (pts.x1 + pts.x2) / 2);
        ed.text.setAttribute("y", (pts.y1 + pts.y2) / 2 - 8);
      }
      ed.g.style.transitionDuration = duration;
      ed.g.classList.toggle("is-hidden", !!(hidden[eid] || hidden[ed.data.from] || hidden[ed.data.to]));
      setMark(ed.g, marks[eid], "mark-");
    }

    pill.getAnimations().forEach(function (a) {
      a.cancel();
    });
    var message = step.message;
    var msgEdge = message && edges[message.edge];
    var path = msgEdge && endpoints(msgEdge.data, boxes, message.reverse);
    if (!path) {
      pill.style.opacity = "0";
      return;
    }
    function at(x, y) {
      return "translate(" + x + "px," + y + "px) translate(-50%,-50%)";
    }
    // Rest just short of the target box so the pill never covers its label (same rule as the site).
    var rest = restPoint(path, message.label);
    pill.textContent = message.label;
    pill.style.transform = at(rest.x, rest.y);
    pill.style.opacity = "1";
    if (ms > 0) {
      pill.animate(
        [
          { transform: at(path.x1, path.y1), opacity: 0 },
          { transform: at(path.x1, path.y1), opacity: 1, offset: 0.12 },
          { transform: at(rest.x, rest.y), opacity: 1 },
        ],
        { duration: ms, easing: EASE },
      );
    }
  }

  return {
    update: update,
    relayout: function () {
      update(lastStep, 0);
    },
    describe: function (step) {
      return "Diagram. " + step.caption;
    },
  };
}

/* ─────────────────────────── Array renderer ─────────────────────── */

function createArray(stage, sc) {
  stage.classList.add("kit-array");
  var bubbles = sc.view === "bubbles";
  if (bubbles) stage.classList.add("kit-bubbles");
  var bars = el("div", "kit-bars");
  var pointerRow = el("div", "kit-pointers");
  stage.appendChild(bars);
  stage.appendChild(pointerRow);

  var first = sc.steps[0].items;
  var count = first.length;
  var max = 1;
  sc.steps.forEach(function (step) {
    step.items.forEach(function (it) {
      max = Math.max(max, it.value);
    });
  });

  var cols = {};
  first
    .slice()
    .sort(function (a, b) {
      return a.id.localeCompare(b.id, "en", { numeric: true });
    })
    .forEach(function (it) {
      var col = el("div", "kit-col");
      col.style.width = 100 / count + "%";
      var bar = el("div", "kit-bar");
      var value = el("span", "kit-val");
      col.appendChild(bar);
      col.appendChild(value);
      bars.appendChild(col);
      cols[it.id] = { col: col, bar: bar, value: value };
    });
  var pointers = {};
  var lastStep = sc.steps[0];

  function update(step, ms) {
    lastStep = step;
    var duration = ms + "ms";
    var range = step.range || [0, count - 1];
    var marks = step.marks || {};
    step.items.forEach(function (it, index) {
      var c = cols[it.id];
      var mark = marks[it.id] || (index < range[0] || index > range[1] ? "dim" : null);
      c.col.style.transform = "translateX(" + index * 100 + "%)";
      c.col.style.transitionDuration = duration;
      if (bubbles) {
        // Diameter as a share of the column, and a carried bubble floats up (shared with the site: bubble-geometry.ts).
        c.bar.style.width = bubbleWidthPercent(it.value, max) + "%";
        c.bar.style.transform = bubbleIsLifted(mark) ? "translateY(-" + BUBBLE_LIFT_REM + "rem)" : "none";
      } else {
        c.bar.style.height = "calc((100% - 2rem) * " + Math.max(it.value / max, 0.04) + ")";
      }
      c.bar.style.transitionDuration = duration;
      setMark(c.bar, mark, "mark-");
      c.value.textContent = String(it.value);
      // Out of play reads quieter but keeps text contrast (WCAG AA), as on the site: a muted color, not opacity.
      c.value.style.color = mark === "dim" ? "var(--color-ink-muted)" : "";
    });

    var present = {};
    (step.pointers || []).forEach(function (p) {
      present[p.label] = true;
      var node = pointers[p.label];
      if (!node) {
        node = el("span", "kit-pointer", p.label);
        node.style.width = 100 / count + "%";
        pointerRow.appendChild(node);
        pointers[p.label] = node;
      }
      node.style.transform = "translateX(" + p.index * 100 + "%)";
      node.style.transitionDuration = duration;
      node.style.opacity = "1";
    });
    for (var label in pointers) if (!present[label]) pointers[label].style.opacity = "0";
  }

  return {
    update: update,
    relayout: function () {},
    describe: function (step) {
      return "List: " + step.items.map(function (it) { return it.value; }).join(", ") + ". " + step.caption;
    },
  };
}

/* ────────────────────────── Buckets renderer ────────────────────── */

function createBuckets(stage, sc) {
  stage.classList.add("kit-buckets");
  var field = el("div", "kit-bucket-field");
  field.style.aspectRatio = BUCKET_STAGE_RATIO;
  stage.appendChild(field);

  function ids(step) {
    var all = step.input.concat(step.output);
    step.buckets.forEach(function (b) {
      all = all.concat(b.items);
    });
    return all;
  }
  var first = sc.steps[0];
  var total = ids(first).length;
  var boxes = first.buckets.map(function (b) {
    var box = el("div", "kit-bucket");
    var label = el("span", "kit-bucket-label", b.label);
    field.appendChild(box);
    field.appendChild(label);
    return { box: box, label: label };
  });
  var chips = {};
  ids(first)
    .slice()
    .sort(function (a, b) {
      return a.id.localeCompare(b.id, "en", { numeric: true });
    })
    .forEach(function (it) {
      var chip = el("div", "kit-chip");
      chip.style.width = BUCKET_CHIP_W + "%";
      chip.style.height = BUCKET_CHIP_H + "%";
      field.appendChild(chip);
      chips[it.id] = chip;
    });

  function update(step, ms) {
    var layout = bucketLayout(
      step.input.map(function (it) { return it.id; }),
      step.buckets.map(function (b) { return b.items.map(function (it) { return it.id; }); }),
      step.output.map(function (it) { return it.id; }),
      total
    );
    layout.boxes.forEach(function (b, i) {
      var node = boxes[i];
      node.box.style.left = b.x + "%";
      node.box.style.top = b.y + "%";
      node.box.style.width = b.w + "%";
      node.box.style.height = b.h + "%";
      node.label.style.left = b.x + "%";
      node.label.style.top = b.y - 7 + "%";
      node.label.style.width = b.w + "%";
    });
    var marks = step.marks || {};
    ids(step).forEach(function (it) {
      var chip = chips[it.id];
      var place = layout.places[it.id];
      chip.textContent = String(it.value);
      chip.style.transform = "translate(" + (place.x / BUCKET_CHIP_W) * 100 + "%, " + (place.y / BUCKET_CHIP_H) * 100 + "%)";
      chip.style.transitionDuration = ms + "ms";
      setMark(chip, marks[it.id] || null, "mark-");
    });
  }

  return {
    update: update,
    relayout: function () {},
    describe: function (step) {
      var list = function (items) {
        return items.length ? items.map(function (it) { return it.value; }).join(", ") : "none";
      };
      return (
        "Waiting: " + list(step.input) + ". " +
        step.buckets.map(function (b) { return "bucket " + b.label + ": " + list(b.items); }).join("; ") +
        ". Sorted so far: " + list(step.output) + ". " + step.caption
      );
    },
  };
}

/* ─────────────────────── Stack and queue renderer ───────────────────── */

function createLinear(stage, sc) {
  var isStack = sc.kind === "stack";
  stage.classList.add("kit-linear");
  var field = el("div", "kit-linear-field " + (isStack ? "kit-stack" : "kit-queue"));
  field.style.aspectRatio = isStack ? STACK_STAGE_RATIO : QUEUE_STAGE_RATIO;
  stage.appendChild(field);

  var itemW = isStack ? PANCAKE_W : PERSON_W;
  var itemH = isStack ? PANCAKE_H : PERSON_H;
  function everyone(step) {
    return step.waiting.concat(step.items, step.done);
  }
  function idsOf(list) {
    return list.map(function (it) { return it.id; });
  }
  function box(node, b) {
    node.style.left = b.x + "%";
    node.style.top = b.y + "%";
    node.style.width = b.w + "%";
    node.style.height = b.h + "%";
  }
  function tag(text, w, h) {
    var node = el("div", "kit-tag", text);
    node.style.width = w + "%";
    node.style.height = h + "%";
    field.appendChild(node);
    return node;
  }
  function moveTag(node, at, w, h, ms) {
    node.style.visibility = at ? "visible" : "hidden";
    if (!at) return;
    node.style.transform = "translate(" + (at.x / w) * 100 + "%, " + (at.y / h) * 100 + "%)";
    node.style.transitionDuration = ms + "ms";
  }

  // Scenery that never moves comes from an empty layout.
  var scenery = isStack ? stackLayout([], [], []) : queueLayout([], [], []);
  if (isStack) {
    ["Waiting", "Stack", "Popped"].forEach(function (text, i) {
      var plate = el("div", "kit-plate");
      box(plate, scenery.plates[i]);
      var caption = el("span", "kit-plate-caption", text);
      box(caption, { x: scenery.captions[i].x, y: scenery.captions[i].y, w: scenery.captions[i].w, h: scenery.captions[i].h });
      field.appendChild(plate);
      field.appendChild(caption);
    });
  } else {
    var floor = el("div", "kit-floor");
    floor.style.top = scenery.floorY + "%";
    var counter = el("div", "kit-counter", "Counter");
    box(counter, scenery.counter);
    field.appendChild(floor);
    field.appendChild(counter);
  }

  var items = {};
  everyone(sc.steps[0])
    .slice()
    .sort(function (a, b) {
      return a.id.localeCompare(b.id, "en", { numeric: true });
    })
    .forEach(function (it) {
      var wrapper = el("div", "kit-lin-item");
      wrapper.style.width = itemW + "%";
      wrapper.style.height = itemH + "%";
      var label = el(isStack ? "span" : "b", isStack ? "kit-lin-label" : "kit-lin-label kit-person-body");
      if (isStack) {
        var pancake = el("div", "kit-pancake");
        pancake.appendChild(el("span", "kit-pancake-hl"));
        pancake.appendChild(el("span", "kit-pancake-rim"));
        pancake.appendChild(label);
        wrapper.appendChild(pancake);
      } else {
        var person = el("div", "kit-person");
        person.appendChild(el("i", "kit-person-head"));
        person.appendChild(label);
        wrapper.appendChild(person);
      }
      field.appendChild(wrapper);
      items[it.id] = { wrapper: wrapper, label: label };
    });

  var topTag = isStack ? tag("← top", STACK_TAG_W, PANCAKE_H) : null;
  var frontTag = isStack ? null : tag("front", PERSON_W, QUEUE_TAG_H);
  var backTag = isStack ? null : tag("back", PERSON_W, QUEUE_TAG_H);

  function update(step, ms) {
    var layout = (isStack ? stackLayout : queueLayout)(idsOf(step.waiting), idsOf(step.items), idsOf(step.done));
    var marks = step.marks || {};
    everyone(step).forEach(function (it) {
      var item = items[it.id];
      var place = layout.places[it.id];
      item.label.textContent = it.label;
      item.wrapper.style.zIndex = String(place.z);
      item.wrapper.style.transform = "translate(" + (place.x / itemW) * 100 + "%, " + (place.y / itemH) * 100 + "%)";
      item.wrapper.style.transitionDuration = ms + "ms";
      item.wrapper.style.setProperty("--kit-ms", ms + "ms");
      setMark(item.wrapper, marks[it.id] || null, "mark-");
    });
    if (isStack) {
      moveTag(topTag, layout.top, STACK_TAG_W, PANCAKE_H, ms);
    } else {
      var alone = layout.front && layout.back && layout.front.x === layout.back.x;
      frontTag.textContent = alone ? "front · back" : "front";
      moveTag(frontTag, layout.front, PERSON_W, QUEUE_TAG_H, ms);
      moveTag(backTag, alone ? null : layout.back, PERSON_W, QUEUE_TAG_H, ms);
    }
  }

  return {
    update: update,
    relayout: function () {},
    describe: function (step) {
      var list = function (people) {
        return people.length ? people.map(function (it) { return it.label; }).join(", ") : "none";
      };
      return (
        (isStack
          ? "Waiting to push: " + list(step.waiting) + ". Stack, bottom to top: " + list(step.items) + ". Popped so far: " + list(step.done) + ". "
          : "Arriving: " + list(step.waiting) + ". Line, front to back: " + list(step.items) + ". Served so far: " + list(step.done) + ". ") + step.caption
      );
    },
  };
}

/* ───────────────────────── Tree and binary tree renderer ───────────────────────── */

function createTree(stage, sc) {
  var layout = treeLayout(sc.nodes, sc.kind === "binary-tree");
  stage.classList.add("kit-tree-stage");
  var wrap = el("div", "kit-tree");
  var field = el("div", "kit-tree-field");
  field.style.aspectRatio = layout.ratio;
  wrap.appendChild(field);
  stage.appendChild(wrap);

  var canvas = svg("svg", { viewBox: "0 0 100 100", preserveAspectRatio: "none", "class": "kit-tree-edges", "aria-hidden": "true" });
  field.appendChild(canvas);
  var edges = layout.edges.map(function (edge) {
    var line = svg("line", { x1: edge.x1, y1: edge.y1, x2: edge.x2, y2: edge.y2, "class": "kit-tree-edge" });
    canvas.appendChild(line);
    return { node: line, from: edge.from, to: edge.to };
  });

  var labels = {};
  var texts = {};
  var nodes = {};
  var badges = {};
  sc.nodes.forEach(function (n) {
    var spot = layout.spots[n.id];
    var node = el("div", "kit-tree-node");
    node.style.left = spot.x - layout.nodeW / 2 + "%";
    node.style.top = spot.y - layout.nodeH / 2 + "%";
    node.style.width = layout.nodeW + "%";
    node.style.height = layout.nodeH + "%";
    var text = el("span", layout.round ? "kit-tree-label kit-tree-round" : "kit-tree-label", n.label);
    node.appendChild(text);
    field.appendChild(node);
    nodes[n.id] = node;
    texts[n.id] = text;
    labels[n.id] = n.label;

    var note = el("span", "kit-tree-badge");
    note.style.left = spot.x - layout.nodeW + "%";
    note.style.top = spot.y + layout.nodeH / 2 + "%";
    note.style.width = layout.nodeW * 2 + "%";
    note.appendChild(el("i"));
    field.appendChild(note);
    badges[n.id] = note;
  });

  var strip = null;
  var chips = null;
  if (sc.strip) {
    strip = el("div", "kit-tree-strip");
    strip.appendChild(el("span", "kit-tree-strip-title", sc.strip));
    chips = el("span", "kit-tree-chips");
    strip.appendChild(chips);
    wrap.appendChild(strip);
  }

  // A step may give a node other text for that step (a heap swapping values between fixed places).
  function shown(step, id) {
    var own = (step.labels || {})[id];
    return own === undefined ? labels[id] : own;
  }

  function update(step, ms) {
    var marks = step.marks || {};
    var gone = {};
    (step.hidden || []).forEach(function (id) {
      gone[id] = true;
    });
    field.style.setProperty("--kit-ms", ms + "ms");
    sc.nodes.forEach(function (n) {
      nodes[n.id].style.opacity = gone[n.id] ? "0" : "1";
      texts[n.id].textContent = shown(step, n.id);
      setMark(nodes[n.id], marks[n.id] || null, "mark-");
      var text = (step.badges || {})[n.id];
      badges[n.id].style.visibility = text === undefined ? "hidden" : "visible";
      badges[n.id].style.opacity = gone[n.id] ? "0" : "1";
      badges[n.id].firstChild.textContent = text === undefined ? "" : text;
    });
    edges.forEach(function (edge) {
      edge.node.style.opacity = gone[edge.from] || gone[edge.to] ? "0" : "1";
      edge.node.setAttribute("class", "kit-tree-edge");
      var mark = treeEdgeMark(marks[edge.from], marks[edge.to]);
      if (mark) edge.node.classList.add("mark-" + mark);
    });
    if (chips) {
      chips.textContent = "";
      var visited = step.visited || [];
      if (!visited.length) chips.appendChild(el("span", "kit-tree-none", "nothing yet"));
      visited.forEach(function (id) {
        var chip = el("span", "kit-tree-chip", shown(step, id));
        if (marks[id]) chip.classList.add("mark-" + marks[id]);
        chips.appendChild(chip);
      });
    }
  }

  return {
    update: update,
    relayout: function () {},
    describe: function (step) {
      var gone = {};
      (step.hidden || []).forEach(function (id) {
        gone[id] = true;
      });
      var shown = sc.nodes.filter(function (n) {
        return !gone[n.id];
      });
      var sentences = [];
      shown.forEach(function (n) {
        var names = n.children
          .filter(function (child) {
            return child !== null && !gone[child];
          })
          .map(function (child) {
            return shown(step, child);
          });
        if (names.length) sentences.push(shown(step, n.id) + " has " + (names.length === 1 ? "child " : "children ") + names.join(", ") + ".");
      });
      var visited = (step.visited || []).map(function (id) {
        return shown(step, id);
      });
      return (
        (sc.kind === "binary-tree" ? "A binary tree" : "A tree") + " with " + shown.length + " " + (shown.length === 1 ? "node" : "nodes") + ". " +
        sentences.join(" ") + (sc.strip ? " " + sc.strip + ": " + (visited.length ? visited.join(", ") : "nothing yet") + "." : "") + " " + step.caption
      );
    },
  };
}

/* ───────────────────────── Weighted graph renderer ───────────────────────── */

function createGraph(stage, sc) {
  var layout = graphLayout(sc.nodes, sc.edges);
  stage.classList.add("kit-tree-stage");
  var wrap = el("div", "kit-tree");
  var field = el("div", "kit-tree-field");
  field.style.aspectRatio = layout.ratio;
  wrap.appendChild(field);
  stage.appendChild(wrap);

  var canvas = svg("svg", { viewBox: "0 0 100 100", preserveAspectRatio: "none", "class": "kit-tree-edges", "aria-hidden": "true" });
  field.appendChild(canvas);
  var edges = layout.edges.map(function (edge, i) {
    var line = svg("line", { x1: edge.x1, y1: edge.y1, x2: edge.x2, y2: edge.y2, "class": "kit-tree-edge" });
    canvas.appendChild(line);
    var pill = null;
    if (sc.edges[i].weight !== undefined) {
      pill = el("span", "kit-graph-weight", String(sc.edges[i].weight));
      pill.style.left = edge.mx + "%";
      pill.style.top = edge.my + "%";
      field.appendChild(pill);
    }
    return { id: edge.id, line: line, pill: pill };
  });

  var labels = {};
  var nodes = {};
  var badges = {};
  sc.nodes.forEach(function (n) {
    var node = el("div", "kit-tree-node");
    node.style.left = n.x - layout.nodeW / 2 + "%";
    node.style.top = n.y - layout.nodeH / 2 + "%";
    node.style.width = layout.nodeW + "%";
    node.style.height = layout.nodeH + "%";
    node.appendChild(el("span", "kit-tree-label kit-tree-round", n.label));
    field.appendChild(node);
    nodes[n.id] = node;
    labels[n.id] = n.label;

    var note = el("span", "kit-tree-badge");
    note.style.left = n.x - layout.nodeW + "%";
    note.style.top = n.y + layout.nodeH / 2 + "%";
    note.style.width = layout.nodeW * 2 + "%";
    note.appendChild(el("i"));
    field.appendChild(note);
    badges[n.id] = note;
  });

  var chips = null;
  if (sc.strip) {
    var strip = el("div", "kit-tree-strip");
    strip.appendChild(el("span", "kit-tree-strip-title", sc.strip));
    chips = el("span", "kit-tree-chips");
    strip.appendChild(chips);
    wrap.appendChild(strip);
  }

  function update(step, ms) {
    var marks = step.marks || {};
    var edgeMarks = step.edgeMarks || {};
    field.style.setProperty("--kit-ms", ms + "ms");
    sc.nodes.forEach(function (n) {
      setMark(nodes[n.id], marks[n.id] || null, "mark-");
      var text = (step.badges || {})[n.id];
      badges[n.id].style.visibility = text === undefined ? "hidden" : "visible";
      badges[n.id].firstChild.textContent = text === undefined ? "" : text;
    });
    edges.forEach(function (edge) {
      var mark = edgeMarks[edge.id] || null;
      edge.line.setAttribute("class", "kit-tree-edge");
      if (mark) edge.line.classList.add("mark-" + mark);
      if (edge.pill) edge.pill.className = "kit-graph-weight" + (mark && mark !== "dim" ? " mark-" + mark : "");
    });
    if (chips) {
      chips.textContent = "";
      var visited = step.visited || [];
      if (!visited.length) chips.appendChild(el("span", "kit-tree-none", "nothing yet"));
      visited.forEach(function (id) {
        var chip = el("span", "kit-tree-chip", labels[id]);
        if (marks[id]) chip.classList.add("mark-" + marks[id]);
        chips.appendChild(chip);
      });
    }
  }

  return {
    update: update,
    relayout: function () {},
    describe: function (step) {
      var roads = sc.edges.map(function (e) {
        return labels[e.from] + " to " + labels[e.to] + (e.weight === undefined ? "" : " costs " + e.weight);
      });
      var visited = (step.visited || []).map(function (id) {
        return labels[id];
      });
      return (
        "A graph with " + sc.nodes.length + " nodes. " + roads.join(", ") + "." +
        (sc.strip ? " " + sc.strip + ": " + (visited.length ? visited.join(", ") : "nothing yet") + "." : "") + " " + step.caption
      );
    },
  };
}

/* ─────────────────────────── Growth renderer ─────────────────────────── */

/**
 * Cost against input size (the chart) beside the work of one run (the grid). The chart's axes and curves are
 * fixed; a step changes which curves show and how they are marked, which runs are dots, a threshold line, and
 * the grid. The geometry (growthLayout, growthX, growthY, growthGridCols, growthTickText) is the site's own.
 */
function createGrowth(stage, sc) {
  var chart = sc.chart;
  var layout = growthLayout(chart);
  var withGrid = sc.steps.some(function (step) {
    return step.grid !== undefined;
  });
  stage.classList.add("kit-growth-stage");
  var wrap = el("div", "kit-growth" + (withGrid ? " has-grid" : ""));
  stage.appendChild(wrap);

  var title = null;
  var cellsBox = null;
  if (withGrid) {
    var work = el("div", "kit-growth-work");
    title = el("p", "kit-growth-title");
    cellsBox = el("div", "kit-growth-cells");
    work.appendChild(title);
    work.appendChild(cellsBox);
    wrap.appendChild(work);
  }

  var canvas = svg("svg", { viewBox: "0 0 " + layout.width + " " + layout.height, "class": "kit-growth-chart", "aria-hidden": "true" });
  wrap.appendChild(canvas);
  function text(x, y, value, cls, anchor) {
    var node = svg("text", { x: x, y: y, "class": cls, "text-anchor": anchor || "start" });
    node.textContent = value;
    canvas.appendChild(node);
    return node;
  }
  layout.yTicks.forEach(function (tick) {
    canvas.appendChild(svg("line", { x1: layout.left, x2: layout.right, y1: tick.at, y2: tick.at, "class": "kit-g-gridline" }));
    text(layout.left - 5, tick.at + 3, growthTickText(tick.value), "kit-g-tick", "end");
  });
  layout.xTicks.forEach(function (tick) {
    text(tick.at, layout.bottom + 12, growthTickText(tick.value), "kit-g-tick", "middle");
  });
  canvas.appendChild(svg("line", { x1: layout.left, x2: layout.right, y1: layout.bottom, y2: layout.bottom, "class": "kit-g-axis-line" }));
  canvas.appendChild(svg("line", { x1: layout.left, x2: layout.left, y1: layout.top, y2: layout.bottom, "class": "kit-g-axis-line" }));
  text((layout.left + layout.right) / 2, layout.height - 3, chart.xLabel, "kit-g-axis", "middle");
  text(4, layout.top - 6, chart.yLabel, "kit-g-axis");

  var threshold = svg("g", { "class": "kit-g-threshold" });
  var thresholdLine = svg("line", { y1: layout.top, y2: layout.bottom });
  var thresholdText = svg("text", { y: layout.bottom - 4 });
  threshold.appendChild(thresholdLine);
  threshold.appendChild(thresholdText);
  canvas.appendChild(threshold);

  var curves = {};
  layout.curves.forEach(function (c) {
    var group = svg("g", { "class": "kit-g-curve" });
    group.appendChild(svg("path", { d: c.d }));
    var label = svg("text", { x: c.labelX, y: c.labelY, "text-anchor": c.anchor });
    label.textContent = c.label;
    group.appendChild(label);
    canvas.appendChild(group);
    curves[c.id] = group;
  });
  var dots = svg("g", {});
  canvas.appendChild(dots);

  function update(step, ms) {
    var marks = step.marks || {};
    var hidden = {};
    (step.hidden || []).forEach(function (id) {
      hidden[id] = true;
    });
    wrap.style.setProperty("--kit-ms", ms + "ms");
    layout.curves.forEach(function (c) {
      var group = curves[c.id];
      group.setAttribute("class", "kit-g-curve" + (marks[c.id] ? " mark-" + marks[c.id] : ""));
      group.style.opacity = hidden[c.id] ? "0" : "1";
    });

    dots.textContent = "";
    (step.points || []).forEach(function (p) {
      var mark = marks[p.id];
      var dot = svg("circle", {
        cx: growthX(chart, p.n),
        cy: growthY(chart, p.cost),
        r: mark && mark !== "dim" ? 4.5 : 3.5,
        "class": "kit-g-point" + (mark ? " mark-" + mark : ""),
      });
      if (hidden[p.id]) dot.style.opacity = "0";
      dots.appendChild(dot);
    });

    if (step.threshold) {
      var x = growthX(chart, step.threshold.n);
      thresholdLine.setAttribute("x1", x);
      thresholdLine.setAttribute("x2", x);
      thresholdText.setAttribute("x", x + 3);
      thresholdText.textContent = step.threshold.label;
      threshold.style.display = "";
    } else threshold.style.display = "none";

    if (cellsBox) {
      var grid = step.grid;
      title.textContent = grid ? grid.title : "\u00a0";
      cellsBox.textContent = "";
      if (grid) {
        var cols = growthGridCols(grid.cells.length, grid.cols);
        cellsBox.style.gridTemplateColumns = "repeat(" + cols + ", minmax(0, 1fr))";
        cellsBox.style.maxWidth = cols * 2.5 + "rem";
        grid.cells.forEach(function (cell) {
          var node = el("span", "kit-growth-cell" + (cell.mark ? " mark-" + cell.mark : ""), cell.label || "");
          cellsBox.appendChild(node);
        });
      }
    }
  }

  return {
    update: update,
    relayout: function () {},
    describe: function (step) {
      var hidden = {};
      (step.hidden || []).forEach(function (id) {
        hidden[id] = true;
      });
      var shown = chart.curves.filter(function (c) { return !hidden[c.id]; }).map(function (c) { return c.label; });
      var dotsText = (step.points || []).filter(function (p) { return !hidden[p.id]; }).map(function (p) { return "n = " + p.n + ": " + p.cost; });
      return (
        "A chart of " + chart.yLabel + " against " + chart.xLabel + ", n up to " + chart.xMax + ". " +
        (shown.length ? "Curves: " + shown.join(", ") + ". " : "") +
        (dotsText.length ? "Measured runs: " + dotsText.join("; ") + ". " : "") +
        (step.threshold ? "A line marks " + step.threshold.label + " at n = " + step.threshold.n + ". " : "") +
        (step.grid ? step.grid.title + ". " : "") +
        step.caption
      );
    },
  };
}

/* ─────────────────────────── Class map renderer ─────────────────────────── */

/**
 * The complexity classes as nested regions, problems as chips placed in them, reductions as arrows. The map and
 * the chips' places are fixed; a step changes which classes and problems show, their marks, and the arrows.
 * The geometry (classMapLayout, classMapArrow) is the site's own.
 */
var CLASS_LABELS = { expspace: "EXPSPACE", exptime: "EXPTIME", pspace: "PSPACE", np: "NP", conp: "co-NP", nphard: "NP-hard", npc: "NP-complete", p: "P", nl: "NL", l: "L" };
var CLASS_REGION_WORDS = { l: "in L", nl: "in NL", p: "in P", npconp: "in NP and co-NP", np: "in NP", npc: "NP-complete", conp: "in co-NP", pspace: "PSPACE-complete", exptime: "EXPTIME-complete", expspace: "EXPSPACE-complete", undecidable: "undecidable" };

function createClasses(stage, sc) {
  var layout = classMapLayout(sc.problems);
  stage.classList.add("kit-classes-stage");
  var wrap = el("div", "kit-classes");
  stage.appendChild(wrap);
  var canvas = svg("svg", { viewBox: "0 0 " + layout.width + " " + layout.height, "class": "kit-classes-map", "aria-hidden": "true" });
  wrap.appendChild(canvas);

  var boxes = {};
  layout.boxes.forEach(function (box) {
    var group = svg("g", { "class": "kit-cm-box" + (box.dashed ? " is-dashed" : "") });
    group.appendChild(svg("rect", { x: box.x, y: box.y, width: box.w, height: box.h, rx: 10 }));
    var label = svg("text", { x: box.labelX, y: box.labelY, "text-anchor": box.anchor });
    label.textContent = box.label;
    group.appendChild(label);
    canvas.appendChild(group);
    boxes[box.id] = group;
  });
  var beyond = svg("text", { x: layout.beyond.x, y: layout.beyond.y, "class": "kit-cm-beyond" });
  beyond.textContent = "Undecidable";
  canvas.appendChild(beyond);
  var arrows = svg("g", {});
  canvas.appendChild(arrows);

  var chips = {};
  var chipNodes = {};
  layout.chips.forEach(function (chip) {
    chips[chip.id] = chip;
    var group = svg("g", { "class": "kit-cm-chip" });
    group.appendChild(svg("rect", { x: chip.x - chip.w / 2, y: chip.y - chip.h / 2, width: chip.w, height: chip.h, rx: chip.h / 2 }));
    var label = svg("text", { x: chip.x, y: chip.y + 3.8, "text-anchor": "middle" });
    label.textContent = chip.label;
    group.appendChild(label);
    canvas.appendChild(group);
    chipNodes[chip.id] = group;
  });

  function hiddenSet(step) {
    var hidden = {};
    (step.hidden || []).forEach(function (id) {
      hidden[id] = true;
    });
    return hidden;
  }

  function update(step, ms) {
    var marks = step.marks || {};
    var hidden = hiddenSet(step);
    wrap.style.setProperty("--kit-ms", ms + "ms");
    layout.boxes.forEach(function (box) {
      var group = boxes[box.id];
      group.setAttribute("class", "kit-cm-box" + (box.dashed ? " is-dashed" : "") + (marks[box.id] ? " mark-" + marks[box.id] : ""));
      group.style.opacity = hidden[box.id] ? "0" : "";
    });
    beyond.style.opacity = hidden.nphard ? "0" : "";
    layout.chips.forEach(function (chip) {
      var group = chipNodes[chip.id];
      group.setAttribute("class", "kit-cm-chip" + (marks[chip.id] ? " mark-" + marks[chip.id] : ""));
      group.style.opacity = hidden[chip.id] ? "0" : "";
    });
    arrows.textContent = "";
    (step.arrows || []).forEach(function (a) {
      var path = classMapArrow(chips[a.from], chips[a.to]);
      var group = svg("g", { "class": "kit-cm-arrow" + (a.mark ? " mark-" + a.mark : "") });
      group.appendChild(svg("line", { x1: path.x1, y1: path.y1, x2: path.x2, y2: path.y2 }));
      group.appendChild(svg("polygon", { points: path.head }));
      arrows.appendChild(group);
    });
  }

  return {
    update: update,
    relayout: function () {},
    describe: function (step) {
      var hidden = hiddenSet(step);
      var label = function (id) {
        return chips[id] ? chips[id].label : id;
      };
      var classes = CLASS_IDS.filter(function (id) { return !hidden[id]; }).map(function (id) { return CLASS_LABELS[id]; });
      var shown = sc.problems.filter(function (p) { return !hidden[p.id]; }).map(function (p) { return p.label + " (" + CLASS_REGION_WORDS[p.region] + ")"; });
      var arrowsText = (step.arrows || []).map(function (a) { return label(a.from) + " reduces to " + label(a.to); });
      return (
        (classes.length ? "A map of complexity classes: " + classes.join(", ") + ". " : "An empty map of complexity classes. ") +
        (shown.length ? "Problems: " + shown.join(", ") + ". " : "") +
        (arrowsText.length ? "Arrows: " + arrowsText.join("; ") + ". " : "") +
        step.caption
      );
    },
  };
}

/* ───────────────────────────── Player ───────────────────────────── */

var ICONS = {
  restart: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  prev: '<path d="m15 18-6-6 6-6"/>',
  next: '<path d="m9 18 6-6-6-6"/>',
  play: '<path d="M7 4.5v15l13-7.5z" fill="currentColor"/>',
  pause: '<path d="M7 4h3.5v16H7zM13.5 4H17v16h-3.5z" fill="currentColor"/>',
};

function createAutomaton(stage, sc) {
  var states = sc.states || [];
  var transitions = sc.transitions || [];
  var layout = automatonLayout(states, transitions);
  stage.classList.add("kit-automaton-stage");
  var wrap = el("div", "kit-automaton");
  stage.appendChild(wrap);
  var labels = {};
  states.forEach(function (s) {
    labels[s.id] = s.label;
  });

  var canvas = null;
  var starts = [];
  var edges = [];
  var pills = [];
  var nodes = {};
  var badges = {};
  // The machine and, for a pushdown automaton, its stack beside it.
  var top = el("div", "kit-fa-top");
  var stackBox = el("div", "kit-fa-stack");
  wrap.appendChild(top);
  if (states.length) {
    var box = el("div", "kit-automaton-scroll");
    canvas = svg("svg", { viewBox: "0 0 " + layout.width + " " + layout.height, "class": "kit-automaton-map", "aria-hidden": "true" });
    box.appendChild(canvas);
    top.appendChild(box);
    layout.starts.forEach(function (start) {
      var g = svg("g", { "class": "kit-fa-arrow" });
      g.appendChild(svg("path", { d: start.path }));
      g.appendChild(svg("polygon", { points: start.head }));
      canvas.appendChild(g);
      starts.push({ id: start.id, node: g });
    });
    layout.edges.forEach(function (edge) {
      var g = svg("g", { "class": "kit-fa-arrow" });
      g.appendChild(svg("path", { d: edge.path }));
      g.appendChild(svg("polygon", { points: edge.head }));
      canvas.appendChild(g);
      edges.push({ edge: edge, node: g });
    });
    // Labels after every arrow, so no line crosses a label.
    transitions.forEach(function (t, i) {
      var edge = layout.edges[i];
      var g = svg("g", { "class": "kit-fa-pill" });
      g.appendChild(svg("rect", { x: edge.lx - edge.lw / 2, y: edge.ly - 9, width: edge.lw, height: 18, rx: 9 }));
      var text = svg("text", { x: edge.lx, y: edge.ly + 4.5, "text-anchor": "middle" });
      text.textContent = t.label;
      g.appendChild(text);
      canvas.appendChild(g);
      pills.push({ edge: edge, node: g });
    });
    states.forEach(function (s, i) {
      var spot = layout.states[i];
      var g = svg("g", { "class": "kit-fa-state" });
      g.appendChild(svg("circle", { cx: spot.cx, cy: spot.cy, r: layout.r, "class": "kit-fa-disc" }));
      if (s.accept) g.appendChild(svg("circle", { cx: spot.cx, cy: spot.cy, r: layout.r - 4, "class": "kit-fa-ring" }));
      var text = svg("text", { x: spot.cx, y: spot.cy + 5, "text-anchor": "middle", "class": s.label.length > 3 ? "is-long" : "" });
      text.textContent = s.label;
      g.appendChild(text);
      var note = svg("g", { "class": "kit-fa-badge" });
      note.appendChild(svg("rect", { y: spot.by - 8.5, height: 17, rx: 8.5 }));
      var noteText = svg("text", { x: spot.bx + (spot.anchor === "start" ? 4 : spot.anchor === "end" ? -4 : 0), y: spot.by + 4, "text-anchor": spot.anchor });
      note.appendChild(noteText);
      g.appendChild(note);
      canvas.appendChild(g);
      nodes[s.id] = g;
      badges[s.id] = { node: note, rect: note.firstChild, text: noteText, spot: spot };
    });
  }

  top.appendChild(stackBox);
  var bottom = el("div", "kit-fa-bottom");
  var tapeBox = el("div", "kit-fa-tape");
  var result = el("span", "kit-fa-result");
  bottom.appendChild(tapeBox);
  bottom.appendChild(result);
  wrap.appendChild(bottom);
  var chartRow = el("div", "kit-fa-bottom kit-fa-chart-row");
  var chartBox = el("div", "kit-fa-chart");
  chartRow.appendChild(chartBox);
  wrap.appendChild(chartRow);

  function drawStack(stack) {
    stackBox.textContent = "";
    stackBox.style.display = stack ? "" : "none";
    top.style.display = stack || states.length ? "" : "none";
    if (!stack) return;
    var cells = stack.cells || [];
    stackBox.appendChild(el("span", "kit-fa-tape-label", stack.label || "Stack"));
    var column = el("div", "kit-fa-stack-cells");
    if (!cells.length) column.appendChild(el("span", "kit-fa-cell is-empty", "empty"));
    cells.forEach(function (cell, i) {
      var c = el("span", "kit-fa-cell", cell);
      var mark = (stack.marks || {})[i];
      if (mark) c.classList.add("mark-" + mark);
      column.appendChild(c);
    });
    stackBox.appendChild(column);
  }

  function drawChart(chart) {
    chartBox.textContent = "";
    if (!chart) return;
    var word = chart.word || [];
    var n = word.length;
    if (chart.label) chartBox.appendChild(el("span", "kit-fa-tape-label", chart.label));
    var grid = el("div", "kit-fa-chart-cells");
    grid.style.gridTemplateColumns = "repeat(" + 2 * n + ", 1.75rem)";
    (chart.rows || []).forEach(function (row, r) {
      row.forEach(function (cell, start) {
        var spot = automatonChartSpot(n, r + 1, start);
        var c = el("span", "kit-fa-cell kit-fa-chart-cell", cell === null ? "" : cell === "" ? "∅" : cell);
        var mark = (chart.marks || {})[r + 1 + ":" + start];
        if (cell === null) c.classList.add("is-pending");
        else if (mark) c.classList.add("mark-" + mark);
        else if (cell === "") c.classList.add("is-empty");
        c.style.gridColumn = spot.column + " / span " + spot.span;
        c.style.gridRow = String(spot.row);
        grid.appendChild(c);
      });
    });
    word.forEach(function (symbol, start) {
      var spot = automatonChartSpot(n, 0, start);
      var w = el("span", "kit-fa-chart-word", symbol);
      w.style.gridColumn = spot.column + " / span " + spot.span;
      w.style.gridRow = String(spot.row);
      grid.appendChild(w);
    });
    chartBox.appendChild(grid);
  }

  function drawTape(tape) {
    tapeBox.textContent = "";
    if (!tape) return;
    var cells = tape.cells || [];
    if (tape.label) tapeBox.appendChild(el("span", "kit-fa-tape-label", tape.label));
    var grid = el("div", "kit-fa-cells");
    grid.style.gridTemplateColumns = "repeat(" + (cells.length + 1) + ", 2rem)";
    if (!cells.length) {
      var empty = el("span", "kit-fa-cell is-empty", "ε");
      empty.style.gridColumn = "1";
      grid.appendChild(empty);
    }
    cells.forEach(function (cell, i) {
      var c = el("span", "kit-fa-cell", cell);
      var mark = (tape.marks || {})[i];
      if (mark) c.classList.add("mark-" + mark);
      c.style.gridColumn = String(i + 1);
      c.style.gridRow = "1";
      grid.appendChild(c);
    });
    if (tape.head !== undefined) {
      var done = tape.head >= cells.length;
      var head = el("span", "kit-fa-head", done ? "end" : "▲");
      head.style.gridColumn = String((done ? cells.length : tape.head) + 1);
      head.style.gridRow = "2";
      grid.appendChild(head);
    }
    (tape.groups || []).forEach(function (group) {
      var g = el("span", "kit-fa-group" + (group.mark ? " mark-" + group.mark : ""), group.label);
      g.style.gridColumn = group.from + 1 + " / " + (group.to + 2);
      g.style.gridRow = "3";
      grid.appendChild(g);
    });
    tapeBox.appendChild(grid);
  }

  function update(step, ms) {
    var marks = step.marks || {};
    var edgeMarks = step.edgeMarks || {};
    var hidden = {};
    (step.hidden || []).forEach(function (id) {
      hidden[id] = true;
    });
    wrap.style.setProperty("--kit-ms", ms + "ms");
    starts.forEach(function (start) {
      start.node.style.opacity = hidden[start.id] ? "0" : "";
    });
    edges.forEach(function (item, i) {
      var e = item.edge;
      var mark = edgeMarks[e.id];
      var gone = hidden[e.id] || hidden[e.from] || hidden[e.to];
      item.node.setAttribute("class", "kit-fa-arrow" + (mark ? " mark-" + mark : ""));
      item.node.style.opacity = gone ? "0" : "";
      pills[i].node.setAttribute("class", "kit-fa-pill" + (mark ? " mark-" + mark : ""));
      pills[i].node.style.opacity = gone ? "0" : "";
    });
    states.forEach(function (s) {
      var mark = marks[s.id];
      nodes[s.id].setAttribute("class", "kit-fa-state" + (mark ? " mark-" + mark : ""));
      nodes[s.id].style.opacity = hidden[s.id] ? "0" : "";
      var text = (step.badges || {})[s.id];
      var b = badges[s.id];
      b.node.style.visibility = text === undefined ? "hidden" : "visible";
      b.text.textContent = text === undefined ? "" : text;
      var w = 8 + (text || "").length * 6.6;
      b.rect.setAttribute("width", w);
      b.rect.setAttribute("x", b.spot.bx - (b.spot.anchor === "start" ? 0 : b.spot.anchor === "end" ? 1 : 0.5) * w);
    });
    drawTape(step.tape);
    drawStack(step.stack);
    drawChart(step.chart);
    chartRow.style.display = step.chart ? "" : "none";
    // With a chart and no tape, the verdict sits beside the chart.
    var resultBeside = step.chart && !step.tape;
    (resultBeside ? chartRow : bottom).appendChild(result);
    bottom.style.display = step.tape || (step.result && !resultBeside) ? "" : "none";
    if (step.result) {
      result.style.display = "";
      result.className = "kit-fa-result" + (step.result.accepted ? " is-accepted" : "");
      result.textContent = (step.result.accepted ? "✓ " : "✕ ") + (step.result.text || (step.result.accepted ? "Accepted" : "Rejected"));
    } else {
      result.style.display = "none";
    }
  }

  return {
    update: update,
    relayout: function () {},
    describe: function (step) {
      var hidden = {};
      (step.hidden || []).forEach(function (id) {
        hidden[id] = true;
      });
      var parts = [];
      var shown = states.filter(function (s) {
        return !hidden[s.id];
      });
      if (shown.length) {
        parts.push("A machine with " + shown.length + " " + (shown.length === 1 ? "state" : "states") + ".");
        var startNames = shown.filter(function (s) { return s.start; }).map(function (s) { return s.label; });
        if (startNames.length) parts.push("Start: " + startNames.join(", ") + ".");
        var acc = shown.filter(function (s) { return s.accept; }).map(function (s) { return s.label; });
        if (acc.length) parts.push("Accepting: " + acc.join(", ") + ".");
        var arrows = transitions
          .filter(function (t) {
            return !hidden[t.from] && !hidden[t.to] && !hidden[automatonEdgeId(t.from, t.to)];
          })
          .map(function (t) {
            return labels[t.from] + " to " + labels[t.to] + " on " + t.label;
          });
        if (arrows.length) parts.push("Transitions: " + arrows.join("; ") + ".");
      }
      if (step.tape) {
        var cells = step.tape.cells || [];
        parts.push((step.tape.label || "Tape") + ": " + (cells.length ? cells.join(" ") : "empty") + ".");
        if (step.tape.head !== undefined) parts.push(step.tape.head >= cells.length ? "All of it has been read." : "Next to read: position " + (step.tape.head + 1) + ", " + cells[step.tape.head] + ".");
      }
      if (step.stack) {
        var stackCells = (step.stack.cells || []).slice().reverse();
        parts.push((step.stack.label || "Stack") + ", top first: " + (stackCells.length ? stackCells.join(" ") : "empty") + ".");
      }
      if (step.chart) {
        var word = step.chart.word || [];
        var filled = [];
        (step.chart.rows || []).forEach(function (row, r) {
          row.forEach(function (cell, start) {
            if (cell !== null) filled.push(word.slice(start, start + r + 1).join("") + ": " + (cell === "" ? "∅" : cell));
          });
        });
        parts.push((step.chart.label || "Table") + " for " + word.join(" ") + ". " + (filled.length ? filled.join("; ") : "Nothing filled yet") + ".");
      }
      if (step.result) parts.push((step.result.text || (step.result.accepted ? "Accepted" : "Rejected")) + ".");
      return parts.join(" ") + " " + step.caption;
    },
  };
}

/* ─────────────────────────── Truth table renderer ───────────────────── */

function createTruthTable(stage, sc) {
  stage.classList.add("kit-tt-stage");
  var columns = sc.columns;
  var lastInput = -1;
  columns.forEach(function (c, i) {
    if (c.input) lastInput = i;
  });
  var wrap = el("div", "kit-tt");
  var scroll = el("div", "kit-tt-scroll");
  var table = el("table", "kit-tt-table");
  table.setAttribute("aria-hidden", "true");
  var head = el("tr");
  var heads = {};
  function rule(row, tag) {
    row.appendChild(el(tag, "kit-tt-rule"));
  }
  columns.forEach(function (c, i) {
    var th = el("th", "kit-tt-head", c.label);
    heads[c.id] = th;
    head.appendChild(th);
    if (i === lastInput) rule(head, "th");
  });
  if (sc.noteLabel) head.appendChild(el("th", "kit-tt-note-head", sc.noteLabel));
  var thead = el("thead");
  thead.appendChild(head);
  table.appendChild(thead);
  var tbody = el("tbody");
  var rows = [];
  for (var r = 0; r < sc.rows; r++) {
    var tr = el("tr", "kit-tt-row");
    var cells = {};
    columns.forEach(function (c, i) {
      var td = el("td", "kit-tt-cell");
      cells[c.id] = td;
      tr.appendChild(td);
      if (i === lastInput) rule(tr, "td");
    });
    var note = el("td", "kit-tt-note");
    if (sc.noteLabel) tr.appendChild(note);
    tbody.appendChild(tr);
    rows.push({ tr: tr, cells: cells, note: note });
  }
  table.appendChild(tbody);
  scroll.appendChild(table);
  wrap.appendChild(scroll);
  var verdict = el("p", "kit-tt-verdict");
  wrap.appendChild(verdict);
  stage.appendChild(wrap);

  function update(step, ms) {
    var hiddenColumns = {};
    (step.hiddenColumns || []).forEach(function (id) {
      hiddenColumns[id] = true;
    });
    var hiddenRows = {};
    (step.hiddenRows || []).forEach(function (n) {
      hiddenRows[n] = true;
    });
    columns.forEach(function (c) {
      var mark = (step.columnMarks || {})[c.id];
      heads[c.id].className = "kit-tt-head" + (mark ? " mark-" + mark : "");
      heads[c.id].style.opacity = hiddenColumns[c.id] ? "0" : "";
      heads[c.id].style.transitionDuration = ms + "ms";
    });
    rows.forEach(function (row, r) {
      row.tr.style.opacity = hiddenRows[r] ? "0" : "";
      row.tr.style.transitionDuration = ms + "ms";
      columns.forEach(function (c, i) {
        var value = step.values[r][i];
        var blank = value === null || value === undefined;
        var mark = (step.cellMarks || {})[truthCellKey(r, c.id)] || (blank ? undefined : (step.rowMarks || {})[r]);
        var td = row.cells[c.id];
        td.textContent = truthCellText(value);
        td.className = "kit-tt-cell" + (mark ? " mark-" + mark : value === false ? " is-false" : "");
        td.style.opacity = hiddenColumns[c.id] ? "0" : "";
        td.style.transitionDuration = ms + "ms";
      });
      row.note.textContent = (step.notes || {})[r] || "";
    });
    if (step.verdict) {
      verdict.style.display = "";
      verdict.className = "kit-tt-verdict" + (step.verdict.holds ? " is-true" : "");
      verdict.textContent = (step.verdict.holds ? "✓ " : "✕ ") + step.verdict.text;
    } else {
      verdict.style.display = "none";
    }
  }

  return {
    update: update,
    relayout: function () {},
    describe: function (step) {
      var hiddenColumns = {};
      (step.hiddenColumns || []).forEach(function (id) {
        hiddenColumns[id] = true;
      });
      var shown = columns.filter(function (c) {
        return !hiddenColumns[c.id];
      });
      var parts = ["A table with " + sc.rows + " " + (sc.rows === 1 ? "row" : "rows") + " and columns " + shown.map(function (c) { return c.label; }).join(", ") + "."];
      step.values.forEach(function (row, r) {
        if ((step.hiddenRows || []).indexOf(r) >= 0) return;
        var cells = columns
          .map(function (c, i) {
            return hiddenColumns[c.id] ? null : c.label + " " + truthCellSpoken(row[i]);
          })
          .filter(Boolean);
        var note = (step.notes || {})[r];
        parts.push("Row " + (r + 1) + ": " + cells.join(", ") + (note ? ", " + sc.noteLabel + ": " + note : "") + ".");
      });
      if (step.verdict) parts.push(step.verdict.text + ".");
      return parts.join(" ") + " " + step.caption;
    },
  };
}

/* ─────────────────────────── Trace renderer ───────────────────── */

/**
 * A compiler pass as the textbook traces it: the action on top, then a stack and an input in one band, then a
 * table with fixed titles and an output list side by side, and a verdict underneath. Which parts there are comes
 * from the scenario's top level (stack, input, table, output); every step fills them in.
 */
function createTrace(stage, sc) {
  stage.classList.add("kit-tr-stage");
  var wrap = el("div", "kit-tr");
  wrap.setAttribute("aria-hidden", "true");
  var action = el("p", "kit-tr-action");
  action.appendChild(el("span", "kit-tr-title", "Action"));
  var actionText = el("span", "kit-tr-pill");
  action.appendChild(actionText);
  wrap.appendChild(action);
  var vertical = !!(sc.stack && sc.stack.vertical);

  function part(label, className) {
    var box = el("div", className);
    box.appendChild(el("span", "kit-tr-title", label));
    return box;
  }

  var band = el("div", "kit-tr-band");
  var lower = el("div", "kit-tr-band");
  var stackList = null;
  if (sc.stack) {
    var stackBox = part(sc.stack.label, vertical ? "kit-tr-part kit-tr-column" : "kit-tr-part kit-tr-row");
    stackList = el("ol", vertical ? "kit-tr-stack is-vertical" : "kit-tr-stack");
    stackBox.appendChild(stackList);
    (vertical ? lower : band).appendChild(stackBox);
  }
  var tape = null;
  if (sc.input) {
    var inputBox = part(sc.input.label, "kit-tr-part kit-tr-row");
    tape = el("div", "kit-tr-tape");
    inputBox.appendChild(tape);
    band.appendChild(inputBox);
  }
  var heads = {};
  var rowHeads = {};
  var cells = {};
  var scroll = null;
  if (sc.table) {
    var tableBox = el("div", "kit-tr-part kit-tr-column");
    if (sc.table.label) tableBox.appendChild(el("span", "kit-tr-title", sc.table.label));
    scroll = el("div", "kit-tr-scroll");
    var table = el("table", "kit-tr-table");
    var thead = el("thead");
    var hr = el("tr");
    hr.appendChild(el("th", "kit-tr-corner", sc.table.corner || ""));
    sc.table.columns.forEach(function (c) {
      var th = el("th", "kit-tr-head", c.label);
      heads[c.id] = th;
      hr.appendChild(th);
    });
    thead.appendChild(hr);
    table.appendChild(thead);
    var tbody = el("tbody");
    sc.table.rows.forEach(function (row) {
      var tr = el("tr");
      var th = el("th", "kit-tr-head is-row", row.label);
      rowHeads[row.id] = th;
      tr.appendChild(th);
      sc.table.columns.forEach(function (c) {
        var td = el("td", "kit-tr-cell");
        cells[traceCellKey(row.id, c.id)] = td;
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    scroll.appendChild(table);
    tableBox.appendChild(scroll);
    lower.appendChild(tableBox);
  }
  var outputList = null;
  if (sc.output) {
    var outputBox = part(sc.output.label, "kit-tr-part kit-tr-column kit-tr-output");
    outputList = el("ol", "kit-tr-lines");
    outputBox.appendChild(outputList);
    lower.appendChild(outputBox);
  }
  if (band.childNodes.length) wrap.appendChild(band);
  if (lower.childNodes.length) wrap.appendChild(lower);
  var verdict = el("p", "kit-tr-verdict");
  wrap.appendChild(verdict);
  stage.appendChild(wrap);

  function markClass(base, mark) {
    return base + (mark ? " mark-" + mark : "");
  }

  function update(step, ms) {
    if (step.action) {
      action.style.display = "";
      actionText.textContent = step.action.text;
      actionText.className = markClass("kit-tr-pill", step.action.mark);
    } else action.style.display = "none";

    if (stackList) {
      stackList.textContent = "";
      var stack = step.stack || { cells: [] };
      if (!stack.cells.length) stackList.appendChild(el("li", "kit-tr-empty", "empty"));
      stack.cells.forEach(function (cell, n) {
        var li = el("li", markClass("kit-tr-sym", (stack.marks || {})[n]));
        li.appendChild(el("span", null, cell.text));
        if (cell.note) li.appendChild(el("span", "kit-tr-note", cell.note));
        stackList.appendChild(li);
      });
    }

    if (tape) {
      tape.textContent = "";
      var input = step.input || { cells: [] };
      var count = Math.max(input.cells.length, 1) + 1;
      tape.style.gridTemplateColumns = "repeat(" + count + ", minmax(2rem, auto))";
      if (!input.cells.length) tape.appendChild(el("span", "kit-tr-sym is-empty", "ε"));
      input.cells.forEach(function (cell, n) {
        var span = el("span", markClass("kit-tr-sym", (input.marks || {})[n]), cell === " " ? "␣" : cell);
        span.style.gridColumn = String(n + 1);
        span.style.gridRow = "1";
        tape.appendChild(span);
      });
      if (input.head !== undefined) {
        var done = input.head >= input.cells.length;
        var head = el("span", "kit-tr-head-mark", done ? "end" : "▲");
        head.style.gridColumn = String((done ? input.cells.length : input.head) + 1);
        head.style.gridRow = "2";
        tape.appendChild(head);
      }
      (input.groups || []).forEach(function (g) {
        var span = el("span", markClass("kit-tr-group", g.mark), g.label);
        span.style.gridColumn = g.from + 1 + " / " + (g.to + 2);
        span.style.gridRow = "3";
        tape.appendChild(span);
      });
    }

    if (sc.table) {
      var t = step.table || { values: [] };
      sc.table.columns.forEach(function (c) {
        heads[c.id].className = markClass("kit-tr-head", (t.columnMarks || {})[c.id]);
      });
      sc.table.rows.forEach(function (row, r) {
        rowHeads[row.id].className = markClass("kit-tr-head is-row", (t.rowMarks || {})[row.id]);
        sc.table.columns.forEach(function (c, i) {
          var value = (t.values[r] || [])[i];
          var blank = value === null || value === undefined || value === "";
          var mark = (t.cellMarks || {})[traceCellKey(row.id, c.id)] || (blank ? undefined : (t.rowMarks || {})[row.id]);
          var td = cells[traceCellKey(row.id, c.id)];
          td.textContent = blank ? "" : value;
          td.className = markClass("kit-tr-cell" + (blank && !mark ? " is-blank" : ""), mark);
        });
      });
      // On a narrow screen the table scrolls. Follow the rightmost cell this step marks, sideways only: one that is
      // looked at or changes, or else one that is done.
      var now = null;
      var finished = null;
      sc.table.rows.forEach(function (row) {
        sc.table.columns.forEach(function (c) {
          var mark = (t.cellMarks || {})[traceCellKey(row.id, c.id)];
          var td = cells[traceCellKey(row.id, c.id)];
          if (mark === "focus" || mark === "change") {
            if (!now || td.offsetLeft > now.offsetLeft) now = td;
          } else if (mark === "settled" && (!finished || td.offsetLeft > finished.offsetLeft)) finished = td;
        });
      });
      var active = now || finished;
      if (active) {
        var titleWidth = rowHeads[sc.table.rows[0].id].offsetWidth;
        scroll.scrollLeft = traceScrollLeft(scroll.scrollLeft, scroll.clientWidth, titleWidth, active.offsetLeft, active.offsetLeft + active.offsetWidth);
      }
    }

    if (outputList) {
      outputList.textContent = "";
      var output = step.output || { lines: [] };
      if (!output.lines.length) outputList.appendChild(el("li", "kit-tr-empty", "nothing yet"));
      output.lines.forEach(function (line, n) {
        var li = el("li", markClass("kit-tr-line", (output.marks || {})[n]));
        li.appendChild(el("span", "kit-tr-num", String(n + (sc.output.start === undefined ? 1 : sc.output.start))));
        li.appendChild(document.createTextNode(line));
        outputList.appendChild(li);
      });
    }

    if (step.verdict) {
      verdict.style.display = "";
      verdict.className = "kit-tr-verdict" + (step.verdict.holds ? " is-true" : "");
      verdict.textContent = (step.verdict.holds ? "✓ " : "✕ ") + step.verdict.text;
    } else verdict.style.display = "none";

    Array.prototype.forEach.call(wrap.querySelectorAll(".kit-tr-pill, .kit-tr-cell, .kit-tr-head, .kit-tr-sym, .kit-tr-line, .kit-tr-group"), function (node) {
      node.style.transitionDuration = ms + "ms";
    });
  }

  return {
    update: update,
    relayout: function () {},
    describe: function (step) {
      var parts = [];
      if (step.action) parts.push("Action: " + step.action.text + ".");
      if (sc.stack && step.stack) {
        var items = step.stack.cells.slice().reverse().map(function (c) { return c.note ? c.text + " (" + c.note + ")" : c.text; });
        parts.push(sc.stack.label + ", top first: " + (items.length ? items.join(", ") : "empty") + ".");
      }
      if (sc.input && step.input) {
        var cellsIn = step.input.cells;
        parts.push(sc.input.label + ": " + (cellsIn.length ? cellsIn.join(" ") : "empty") + ".");
        if (step.input.head !== undefined) parts.push(step.input.head >= cellsIn.length ? "All of it has been read." : "Next to read: position " + (step.input.head + 1) + ", " + cellsIn[step.input.head] + ".");
        (step.input.groups || []).forEach(function (g) {
          parts.push(cellsIn.slice(g.from, g.to + 1).join("") + " is " + g.label + ".");
        });
      }
      if (sc.table && step.table) {
        var filled = [];
        sc.table.rows.forEach(function (row, r) {
          sc.table.columns.forEach(function (c, i) {
            var value = (step.table.values[r] || [])[i];
            if (value !== null && value !== undefined && value !== "") filled.push(row.label + ", " + c.label + ": " + traceCellSpoken(value));
          });
        });
        parts.push((sc.table.label || "Table") + ": " + (filled.length ? filled.join("; ") : "nothing filled yet") + ".");
      }
      if (sc.output && step.output) parts.push(sc.output.label + ": " + (step.output.lines.length ? step.output.lines.join("; ") : "nothing yet") + ".");
      if (step.verdict) parts.push(step.verdict.text + ".");
      return parts.join(" ") + " " + step.caption;
    },
  };
}

function icon(name) {
  var node = svg("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" });
  node.innerHTML = ICONS[name];
  return node;
}

function button(label, name, className) {
  var b = el("button", className || "kit-btn kit-icon-btn");
  b.type = "button";
  b.setAttribute("aria-label", label);
  b.title = label;
  b.appendChild(icon(name));
  return b;
}

function showError(root, errors) {
  root.className = "kit-error";
  root.innerHTML = "";
  root.appendChild(el("strong", null, "This visualization's scenario has problems"));
  var list = el("ul");
  errors.forEach(function (message) {
    list.appendChild(el("li", null, message));
  });
  root.appendChild(list);
  if (window.console) console.error("Scenario problems:\n- " + errors.join("\n- "));
}

function initVisualizer(root) {
  var source = document.getElementById(root.getAttribute("data-scenario") || "scenario");
  var sc;
  try {
    sc = JSON.parse(source.textContent);
  } catch (error) {
    return showError(root, ["The scenario is not valid JSON: " + error.message]);
  }
  var errors = validateScenario(sc);
  if (errors.length) return showError(root, errors);

  var n = sc.steps.length;
  var traced = root.getAttribute("data-code") ? $(root.getAttribute("data-code")) : null;
  var codeLines = traced ? traced.querySelectorAll(".line") : [];

  root.textContent = "";
  root.classList.add("kit-viz");
  root.setAttribute("role", "group");
  root.setAttribute("aria-label", root.getAttribute("data-label") || "Step-by-step visualization");

  var stage = el("div", "kit-stage");
  var caption = el("p", "kit-caption");
  caption.setAttribute("aria-live", "polite");
  var renderer =
    sc.kind === "array" ? createArray(stage, sc)
    : sc.kind === "buckets" ? createBuckets(stage, sc)
    : sc.kind === "stack" || sc.kind === "queue" ? createLinear(stage, sc)
    : sc.kind === "tree" || sc.kind === "binary-tree" ? createTree(stage, sc)
    : sc.kind === "graph" ? createGraph(stage, sc)
    : sc.kind === "growth" ? createGrowth(stage, sc)
    : sc.kind === "classes" ? createClasses(stage, sc)
    : sc.kind === "automaton" ? createAutomaton(stage, sc)
    : sc.kind === "truth-table" ? createTruthTable(stage, sc)
    : sc.kind === "trace" ? createTrace(stage, sc)
    : createDiagram(stage, sc);

  var restart = button("Restart", "restart");
  var prev = button("Previous step (←)", "prev");
  var play = button("Play", "play", "kit-btn kit-play");
  var next = button("Next step (→)", "next");
  var group = el("div", "kit-btn-group");
  [restart, prev, play, next].forEach(function (b) {
    group.appendChild(b);
  });

  var range = el("input", "kit-range");
  range.type = "range";
  range.min = "0";
  range.max = String(n - 1);
  range.step = "1";
  range.value = "0";
  range.setAttribute("aria-label", "Step");
  var count = el("span", "kit-count");
  var scrub = el("div", "kit-scrub");
  scrub.appendChild(range);
  scrub.appendChild(count);

  var speeds = el("div", "kit-seg");
  speeds.setAttribute("role", "group");
  speeds.setAttribute("aria-label", "Playback speed");
  var speedButtons = [0.5, 1, 2].map(function (value) {
    var b = el("button", null, value + "×");
    b.type = "button";
    b.addEventListener("click", function () {
      state.speed = value;
      syncSpeed();
    });
    speeds.appendChild(b);
    return { value: value, node: b };
  });

  var controls = el("div", "kit-controls");
  controls.appendChild(group);
  controls.appendChild(scrub);
  controls.appendChild(speeds);

  var legend = el("ul", "kit-legend");
  [["focus", "Looking at"], ["change", "Changing"], ["settled", "Done"]].forEach(function (item) {
    var li = el("li");
    var swatch = el("i");
    swatch.style.background = "var(--color-viz-" + item[0] + ")";
    li.appendChild(swatch);
    li.appendChild(document.createTextNode(item[1]));
    legend.appendChild(li);
  });

  [stage, caption, controls, legend].forEach(function (part) {
    root.appendChild(part);
  });

  var state = { index: 0, playing: false, speed: 1, timer: 0 };
  var stepMs = function () { return 900 / state.speed; };
  var transitionMs = function () { return reduceMotion ? 0 : Math.round(Math.min(stepMs() * 0.6, 520)); };

  function syncSpeed() {
    speedButtons.forEach(function (s) {
      s.node.setAttribute("aria-pressed", String(s.value === state.speed));
    });
  }

  function show(index, animate) {
    state.index = clamp(index, 0, n - 1);
    var step = sc.steps[state.index];
    renderer.update(step, animate ? transitionMs() : 0);
    caption.textContent = step.caption;
    range.value = String(state.index);
    range.style.setProperty("--kit-p", (n > 1 ? (state.index / (n - 1)) * 100 : 0) + "%");
    count.textContent = state.index + 1 + " / " + n;
    stage.setAttribute("role", "img");
    stage.setAttribute("aria-label", renderer.describe(step));
    var wanted = {};
    (step.line === undefined ? [] : [].concat(step.line)).forEach(function (line) {
      wanted[line] = true;
    });
    Array.prototype.forEach.call(codeLines, function (line) {
      line.dataset.active = String(!!wanted[line.dataset.line]);
    });
    restart.disabled = prev.disabled = state.index === 0;
    next.disabled = state.index >= n - 1;
  }

  function schedule() {
    clearTimeout(state.timer);
    state.timer = setTimeout(function () {
      show(state.index + 1, true);
      if (state.index >= n - 1) setPlaying(false);
      else schedule();
    }, stepMs());
  }

  function setPlaying(playing) {
    state.playing = playing && n > 1;
    clearTimeout(state.timer);
    play.setAttribute("aria-label", state.playing ? "Pause" : "Play");
    play.title = state.playing ? "Pause (Space)" : "Play (Space)";
    play.replaceChild(icon(state.playing ? "pause" : "play"), play.firstChild);
    if (state.playing) schedule();
  }

  function stopAndShow(index) {
    setPlaying(false);
    show(index, true);
  }

  play.addEventListener("click", function () {
    if (!state.playing && state.index >= n - 1) show(0, false);
    setPlaying(!state.playing);
  });
  restart.addEventListener("click", function () { stopAndShow(0); });
  prev.addEventListener("click", function () { stopAndShow(state.index - 1); });
  next.addEventListener("click", function () { stopAndShow(state.index + 1); });
  range.addEventListener("input", function () { stopAndShow(Number(range.value)); });

  root.addEventListener("keydown", function (event) {
    var target = event.target;
    if (target.closest && target.closest("input")) return;
    var onControl = !!(target.closest && target.closest("button, a"));
    if (event.key === " " && !onControl) {
      event.preventDefault();
      play.click();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      stopAndShow(state.index + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      stopAndShow(state.index - 1);
    }
  });

  if (window.ResizeObserver) new ResizeObserver(function () { renderer.relayout(); }).observe(stage);

  syncSpeed();
  setPlaying(false);
  show(0, false);
}

/* ─────────────────────────── Recap deck ─────────────────────────── */

/**
 * A page with data-kit="deck" holds one section per slide (data-slide, optional data-title). Only the current
 * slide shows; the bar at the bottom steps through them (buttons, PageUp / PageDown, Home / End, and the arrow
 * keys while no player has focus) and the address keeps #slide-N so a slide can be linked. Without this script,
 * or when printing, every slide is shown one after another.
 */
function initDeck() {
  var deck = $('[data-kit="deck"]');
  if (!deck) return;
  var slides = Array.prototype.slice.call(deck.querySelectorAll("[data-slide]"));
  if (!slides.length) return;
  deck.classList.add("kit-deck-js");

  var prev = button("Previous slide (PageUp)", "prev");
  var next = button("Next slide (PageDown)", "next");
  var title = el("span", "kit-deckbar-title");
  var count = el("span", "kit-deckbar-count");
  var bar = el("nav", "kit-deckbar");
  bar.setAttribute("aria-label", "Slides");
  bar.appendChild(el("span", "kit-deckbar-bar"));
  [prev, title, count, next].forEach(function (part) {
    bar.appendChild(part);
  });
  document.body.appendChild(bar);

  var current = -1;
  function go(index, quiet) {
    index = clamp(index, 0, slides.length - 1);
    if (index === current) return;
    current = index;
    slides.forEach(function (slide, i) {
      slide.hidden = i !== index;
    });
    title.textContent = slides[index].getAttribute("data-title") || "";
    count.textContent = index + 1 + " / " + slides.length;
    bar.firstChild.style.setProperty("--kit-deck-p", ((index + 1) / slides.length) * 100 + "%");
    prev.disabled = index === 0;
    next.disabled = index === slides.length - 1;
    if (!quiet) {
      try {
        history.replaceState(null, "", "#slide-" + (index + 1));
      } catch (e) {
        /* file pages may refuse; the slide still changes */
      }
      window.scrollTo(0, 0);
    }
  }

  prev.addEventListener("click", function () { go(current - 1); });
  next.addEventListener("click", function () { go(current + 1); });
  document.addEventListener("keydown", function (event) {
    var target = event.target;
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
    if (target.closest && target.closest("input, textarea, select")) return;
    var inPlayer = !!(target.closest && target.closest(".kit-viz"));
    if (event.key === "PageDown" || (event.key === "ArrowRight" && !inPlayer)) go(current + 1);
    else if (event.key === "PageUp" || (event.key === "ArrowLeft" && !inPlayer)) go(current - 1);
    else if (event.key === "Home" && !inPlayer) go(0);
    else if (event.key === "End" && !inPlayer) go(slides.length - 1);
    else return;
    event.preventDefault();
  });

  var wanted = /^#slide-(\d+)$/.exec(location.hash);
  go(wanted ? Number(wanted[1]) - 1 : 0, true);
  window.addEventListener("hashchange", function () {
    var m = /^#slide-(\d+)$/.exec(location.hash);
    if (m) go(Number(m[1]) - 1, true);
  });
}

initTheme();
initCodeBlocks();
Array.prototype.forEach.call(document.querySelectorAll('[data-kit="visualizer"]'), initVisualizer);
initDeck();
