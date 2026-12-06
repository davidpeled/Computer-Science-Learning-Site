---
name: visualize-interpreter
description: Use when the user asks to visualize, diagram, animate or explain how the Interpreter pattern works in code you wrote or changed, for example "show me how the rule engine you built evaluates this condition", "explain how this filter string becomes objects" or "animate the expression tree answering for one user". Produces a self-contained HTML page in the CS learning site's style that plays a parsed sentence, drawn as a tree of expression objects, evaluating itself for one real input, each node asking its children and combining their answers, against the user's real classes and code. Typical for feature-flag targeting, search and filter query languages, pricing, discount or permission rules, calculators and formula fields, template conditions, and small DSLs with an AST and an evaluate or interpret method.
---

# Visualize: Interpreter (design pattern)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to the Interpreter pattern. The site's lesson ("Design Patterns / Interpreter") is the reference for the idea itself. It tells it with feature-flag rules: `parse("country = FR and age >= 18 or plan = pro")` builds `Or(And(Is, AtLeast), Is)`, and `matches(user)` walks the tree. Use the **user's own domain names** on the page, not those.

Page settings: `{{FIELD_HUE}}` = `348`, `{{FIELD_NAME}}` = `Design Patterns`, `{{CONCEPT_NAME}}` = `Interpreter`, scenario `kind` = `"diagram"`.

## 1. Confirm the pattern is really in the change

Look for all of these:

- **One class per grammar rule**, all with the same method (`evaluate(ctx)`, `interpret(ctx)`, `matches(x)`, `toSql()`).
- **Terminal** expressions (literals, variables, simple comparisons) that answer from the context directly.
- **Non-terminal** expressions (and, or, not, plus, function calls) that **hold child expressions** and combine their results.
- A **context** passed down (the user, the variables, the row).
- Usually a **parser** that turns text into the tree. It is not the pattern itself; show it only as the first step.

It is probably something else when:

- a `switch` on a node's `type` evaluates a plain data tree: it is an interpreter written as a function; if the operations live in a separate class with a method per node type, that is **Visitor** (use `visualize-visitor`),
- the tree is not a language, just parts and wholes (folders, menus): that is **Composite** (use `visualize-composite`),
- the code only calls an existing engine (a regex, SQL, a JSON-logic library): draw the idea once and say the interpreter is the library's.

## 2. Map the change onto the roles

| Role in Interpreter | What to look for in the change |
| --- | --- |
| Abstract expression | The shared interface and its evaluate method. |
| Terminal expressions | The leaf classes and what each reads from the context. |
| Non-terminal expressions | The combining classes and how each combines (`&&`, `+`, call). |
| Context | What is passed in. Pick one real, interesting input. |
| Parser and client | Where the text comes from, where it is parsed, and who calls evaluate on the root. |

## 3. Scenario outline

Draw the parsed tree as **object nodes**, root on the left next to the client and leaves to the right; each node's `members` line shows its part of the sentence. At most 8 nodes, so pick a real sentence with 2 or 3 operators. 8 to 11 steps:

1. The sentence and its tree: non-terminals `accent`, terminals `focus`.
2. The client asks the root (`message` with the real input).
3. One step per node visited, in the order the code really evaluates: a non-terminal passes the question to a child; a terminal answers (`change`, then a `reverse` message with the real value).
4. Each non-terminal returning its combined answer (`reverse`). Show **short-circuiting** if the code has it: a child that is never asked stays `dim` and the caption says why.
5. The root's final answer to the client.
6. The payoff: new rules are new sentences; a new kind of rule is one class; the limits for large languages.

Choose an input where the answer is not obvious at the start (one side false, the other true).

## 4. Trade-offs to cover

Gains (keep the ones that are true for this code):

- Rules become data that can change without a release; each grammar rule is small, testable code.
- Adding a kind of expression is one class.

Costs (keep the ones that are true for this code):

- Each new operation over the tree (print, optimize, explain) means a method in every class; past a few, a Visitor fits better.
- Walking a tree of objects is slow for heavy use; big grammars need a real parser and engine.
- Input from users must be bounded (size, depth) and never passed to `eval`.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
