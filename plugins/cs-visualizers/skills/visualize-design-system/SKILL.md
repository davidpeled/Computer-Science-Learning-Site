---
name: visualize-design-system
description: Use when the user asks to visualize, diagram or explain how a design system, design tokens or shared UI components work in code you wrote or changed, for example "show me how the theme tokens you added flow into the button" or "explain how this component library keeps screens consistent". Produces a self-contained HTML page in the CS learning site's style that plays the chain step by step against the user's real tokens and components. Typical after adding tokens or CSS variables, a themed component, variants, or a rebrand or dark mode.
---

# Visualize: Design system (frontend architecture)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to Design system. The site's lesson ("Software Design / Design system", told with tokens, a Button with variants, and two screens that get rebranded together) is the reference for the idea itself. Use the **user's own names** on the page, not the lesson's.

Page settings: `{{FIELD_HUE}}` = `40`, `{{FIELD_NAME}}` = `Software Design`, `{{CONCEPT_NAME}}` = `Design system`, scenario `kind` = `"diagram"`.

## 1. Confirm the concept is really in the change

Look for all of these:

- **Tokens**: named values for color, spacing, radius, type (CSS variables, a theme object, a Tailwind config).
- **Components that read the tokens** and contain no raw colors or magic numbers.
- **Screens that use those components** and choose a variant by meaning (primary, danger), not by value.

It is probably something else when:

- there are shared components but no tokens: it is only componentization, say so in the lead sentence,
- tokens exist but components still hard-code values: map only the parts that really read tokens, and say which do not.

## 2. Map the change onto the roles

Name each role after the user's real component, function or file, and use them in the "What changed in your code" table.

| Role in Design system | What to look for in the change |
| --- | --- |
| Token set | The file or variables holding the decisions. Show two or three real tokens in `members`. |
| Component | The shared component that reads them (Button, Card). Show its variants in `members`. |
| Screen | A feature or page that uses the component. Use two, to show consistency. |
| Variant | The prop that picks a different token for the same component. |
| Theme or rebrand | A change of token values (new brand color, dark mode). |

## 3. Scenario outline

Adapt to the real flow, 6 to 12 steps. Each step's `line` must point at the real code that does what the caption says.

1. Before: each screen picks its own value (show two slightly different ones).
2. The decisions are written once as named tokens.
3. The component reads the tokens (message: the token name).
4. A screen uses the component and states its meaning.
5. A variant picks another token for the same component.
6. Both screens now match by construction.
7. A token value changes (mark the tokens `change`).
8. Every component and screen updates, with no search for the old value.
9. Payoff: tokens, then components, then screens. Mark the chain `accent`.

## 4. Trade-offs to cover

Gains (keep the ones that are true for this code):

- Screens look and behave the same, by construction.
- A rebrand, theme or dark mode is a change in one place.
- Designers and developers share one vocabulary.

Costs (keep the ones that are true for this code):

- It only works if people actually use it. One hand-written value breaks the guarantee.
- Missing components push teams to work around the system, so it needs an owner.
- A system that is too rigid slows teams down, so allow a clear way to extend it.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
