---
name: visualize-herbrand-structures
description: Use when the user asks to visualize or explain how code you wrote or changed derives facts from rules until nothing new appears, or what a database or rule set treats as true, for example "show me how the recursive query you added finds every ancestor", "walk me through the permission inference rounds" or "why does this Datalog rule not derive that fact?". Produces a self-contained HTML page in the CS learning site's style that lists every atom the language can state as a row and fills in the least Herbrand model round by round, marking the facts each round adds, until a fixpoint. Typical for recursive SQL (WITH RECURSIVE), Datalog and Prolog, transitive closure of permissions, groups or dependencies, build systems and incremental computations, and forward-chaining rule engines.
---

# Visualize: Herbrand structures (logic)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to Herbrand structures and least models. The site's lesson ("Logic / Herbrand structures") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `130`, `{{FIELD_NAME}}` = `Logic`, `{{CONCEPT_NAME}}` = `Herbrand structures`, scenario `kind` = `"truth-table"`.

## 1. Find the names, the facts and the rules

- **The names**: the constants in the data (user ids, group names, package names). They are the whole domain. Pick 3 or 4, so all pairs fit in 16 rows, each at most 6 characters.
- **The facts**: the base relation stored in a table (`member_of`, `depends_on`, `parent`).
- **The rules**: Horn clauses, "if these hold, so does that": the recursive part of a CTE, a Datalog rule, a loop that adds implied entries. Write each as a formula and name it (rule 1, rule 2).
- **The evaluation**: how the code applies the rules (naive rounds, semi-naive, a worklist). Show rounds; say if the code is smarter.

## 2. Scenario outline (4 to 10 steps)

Columns: `x`, `y` (`input: true`), the base relation (`input: true`), then one column per round, titled `"Anc, round k"` (the derived relation's name). Rows: every pair of names, in order.

1. The names, the facts (`accent` on the true base cells), the derived columns blank: in a Herbrand structure, these rows are every atom there is.
2. One step per round: fill the round's column, `focus` its title, mark facts first derived in this round `change` and older ones `settled`, and list the new facts in the caption with the rule that produced them.
3. The fixpoint: the next round adds nothing. `dim` the rows that stay false and give the `verdict` "Least Herbrand model: n facts". Say that every model of the rules contains these facts, and that the rest are false by the closed-world assumption.

## 3. Roles to look for

| Role | What to look for in the code |
| --- | --- |
| Herbrand universe | The ids that occur in the data |
| Facts | Rows of the base table |
| Horn rule | The recursive step: a join that produces new rows |
| Round | One pass of the loop or one iteration of the CTE |
| Fixpoint | The check that nothing new was added |

## 4. Points to make

- **Least, not only.** The rules have bigger models too; the code answers from the smallest one, the facts the rules force.
- **Closed world.** A missing row is read as false. Say whether that is right for the user's data.
- **Termination.** With finitely many names there are finitely many atoms, so the rounds must stop. Function symbols (generated ids) can make the universe infinite.
- **Semi-naive evaluation** joins only last round's new facts, which is what makes real engines fast.

## Finish

Validate the page and tell the user where it is, as the guide describes.
