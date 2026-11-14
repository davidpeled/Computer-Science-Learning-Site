---
name: pr-recap
description: Use when the user asks to recap, present, walk through or explain a whole pull request, branch or set of commits as a presentation, deck, slides or summary page, for example "recap this PR as a presentation", "make slides that explain my branch for the reviewers", "show how this PR fits into the existing code". Produces one self-contained HTML slide deck in the CS learning site's style - a summary, a file-by-file change map, a flow slide that shows the PR's new parts inside the code that already existed, and one step-by-step visualization per concept the PR uses (it reuses the matching visualize-<concept> skills) - and ends with the review points. For a single concept in a change, use that concept's visualize skill instead.
---

# Recap a pull request as a slide deck

Follow `../../kit/GUIDE.md` for the page, the scenario formats and the writing rules, and its section "Recap decks" for the deck. This skill covers the job around it: reading the PR, deciding the slides, and reusing the concept skills. The finished example is `../../kit/examples/pr-recap.html`; open it first and match its length and tone.

The reader is a **reviewer** (or the author presenting): someone who needs to know what the PR does, where it sits in the product, and what to check, in a few minutes.

## 1. Get the change

- A PR number or URL: `gh pr view <n> --json title,body,baseRefName,headRefName,files` and `gh pr diff <n>`.
- A branch or "my changes": `git diff <base>...HEAD --stat`, then `git diff <base>...HEAD` for the parts you need, and `git log <base>..HEAD --oneline`.
- Base is the PR's base branch, or the repo's default branch when unsure.
- Read the PR description and commit messages for the **intent**. The diff alone says what changed, not why.
- Do **not** change the user's code. If the diff is huge (over about 30 files), group generated files, lockfiles, snapshots and tests into one line each and recap the rest.

## 2. Read around the change

The deck's main job is to show how the change **fits into code that already exists**, and a diff does not contain that. For each changed file, open the code that calls it and the code it calls, until you can trace **one real request, event or command** from where it enters the system to where its result leaves it, passing through the changed parts. Note, in order:

- the entry point (a route, a handler, a CLI command, a UI event),
- each call that crosses a boundary (class to class, module to module),
- which of those calls the PR added, changed or left alone.

That trace is the spine of the flow slide. If the PR has several independent features, pick the one that matters most for the flow slide and cover the rest in the change map and concept slides, or make one deck per feature.

## 3. Find the concepts

For every group of changes, ask what idea it uses, and match it to a skill. List the skills with `ls ../` (the `visualize-*` folders next to this one) and read each candidate's description, then its "Confirm the pattern is really in the change" section to check it is truly there.

- A match with a concept skill: that concept gets a slide, built from that skill's roles, scenario outline and trade-offs.
- Something worth a slide but with no skill (a data migration, a config change, a new endpoint): use `../visualize-concept/SKILL.md`, picking one idea.
- Trivial changes (renames, formatting, a dependency bump) belong in the change map only.

Keep it to **at most 3 concept slides**. Pick the ones a reviewer would find hardest to see in the diff. Say in the footer what you left out.

If a concept's skill says it is probably something else (a switch with no subclassing is a simple factory), follow that skill and say so in the slide's lead.

## 4. Plan the slides

Write the plan down before building (the slide titles, one line each). The deck is always, in this order:

1. **Summary.** Title, one plain sentence on what the PR does for the product, a meta line (PR number, branches, file count, lines added and removed), what it adds, what to look at in review, and one key sentence.
2. **What changed.** One row per file or group of files: the real path, a `new` / `changed` / `removed` tag, the concept, what it does. Reading order, not alphabetical.
3. **Where it fits.** The flow slide from step 2 of this skill (details below).
4. **One slide per concept** (1 to 3). Kicker line, a title that says what the concept does here, a lead sentence stating the problem the old code had, the player with the code, and the roles table with the user's real class names.
5. **Review.** What you gain, what it costs (real ones for this code), and a footer saying what the deck leaves out.

For a very small PR (one concept, two files) drop the change map into the summary and skip the flow slide only if the change has no callers worth showing. Say why in your final message.

## 5. The flow slide

This slide is what makes a recap more than a stack of concept pages. Use scenario `kind` `"diagram"` and the guide's rules, plus:

- **Nodes are the real classes and functions on the path of one request**, left to right in the order they call each other, at most 8. Include the unchanged caller at the start and the unchanged code at the end, so the reader sees what stayed put.
- **Marks tell the story of the PR.** New parts are `accent`, parts the PR changed are `change` while they act, unchanged parts are `focus` while the run is inside them and `settled` at the end. `dim` is for the new parts' siblings that this run does not use.
- **One run, with real values.** Use the request the PR is about (`/dashboard/rest`, not `/dashboard/:kind`), real method names in `message` labels, and say in the caption when the run reaches a part the PR touches ("This is where the PR changes the flow").
- **6 to 9 steps:** the request enters, the run reaches the first changed part, the new parts act in order, the result goes back through the unchanged code, and the last step marks what stayed the same against what is new.
- **Code excerpt:** the entry point and the changed method, copied exactly, with a `// path (unchanged)` or `// path (changed)` comment above each piece. The step `line` numbers refer to this excerpt. Leave `line` out of a step whose code is not in it.

## 6. Build and finish

1. Copy `../../kit/recap-template.html` to `docs/visualizations/pr-<number-or-branch>-recap.html` (or the repo's existing place for such docs).
2. Fill the slides. For each extra concept, copy the whole concept `<section>` and give it new ids: `scenario-2` with `code-2`, and so on, keeping `data-scenario` and `data-code` in step.
3. Fill the field hue (`{{FIELD_HUE}}`) from the main concept's skill, or `262` when there is no main concept, and each slide's `data-title` (it shows in the bar at the bottom).
4. Validate: `node ../../kit/validate-scenario.cjs <deck>.html`. It checks every scenario on the page and finds leftovers like `REPLACE`. Fix everything it reports.
5. Open the deck once if you can (`open <file>`), step through every slide, and check that each player shows its nodes and the highlighted lines are the ones you mean.
6. Tell the user the path and how to open it. Mention which slide to start with and anything you left out. Do not open it for them unless they ask.

## Writing rules for the deck

- **Truth first.** Every file, class, line and number (files changed, lines added) must come from the PR. If the PR only partly follows a concept, say so in that slide's lead and map only what is there.
- **A slide is one idea.** If a slide needs a second paragraph, it is two slides, or one of them is cut.
- **Real names, plain sentences.** One sentence per step, active voice. Explain in everyday words first, then name the class.
- **Be honest in review.** Name at least one real cost and one thing to check, drawn from the code. A recap that only praises the PR is not a recap.
- **No decoration.** No images, no extra sections. The template is the design.
- **No secrets.** Never paste tokens, keys or internal URLs from the diff into the page. It is easy to share.
