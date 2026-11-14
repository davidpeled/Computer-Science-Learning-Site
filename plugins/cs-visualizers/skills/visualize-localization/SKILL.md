---
name: visualize-localization
description: Use when the user asks to visualize, diagram or explain how localization, internationalization (i18n), translations or right-to-left support work in code you wrote or changed, for example "show me how the translations you added are looked up" or "explain how this component supports Japanese". Produces a self-contained HTML page in the CS learning site's style that plays the lookup step by step against the user's real keys and catalogs. Typical after adding an i18n library, message catalogs, plurals, locale-aware formatting or direction (RTL) support.
---

# Visualize: Localization (frontend architecture)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to Localization. The site's lesson ("Software Design / Localization", told with a cart badge that greets the user and counts items in English and Japanese) is the reference for the idea itself. Use the **user's own names** on the page, not the lesson's.

Page settings: `{{FIELD_HUE}}` = `40`, `{{FIELD_NAME}}` = `Software Design`, `{{CONCEPT_NAME}}` = `Localization`, scenario `kind` = `"diagram"`.

## 1. Confirm the concept is really in the change

Look for all of these:

- **Message keys** in components instead of literal user-facing text.
- **Catalogs** (JSON, ICU files, a library's resources), one per language.
- A **translate function or hook** that takes the active locale and returns the text.

It is probably something else when:

- the text is still hard-coded and only wrapped in a function that returns it unchanged: say so in the lead sentence,
- only dates or numbers are formatted with `Intl`: map only that part, it is locale formatting without catalogs.

## 2. Map the change onto the roles

Name each role after the user's real component, function or file, and use them in the "What changed in your code" table.

| Role in Localization | What to look for in the change |
| --- | --- |
| Component | The UI that shows text. Show the keys it asks for in `members`. |
| Translator | The function, hook or library that resolves a key for the active locale. |
| Catalog | One per language, with real keys and strings in `members`. |
| Plural or format rule | The `Intl.PluralRules`, ICU plural or `Intl` formatter used for counts, dates and numbers. |
| Direction | The `dir` attribute, logical CSS properties or RTL switch, if the change has them. |

## 3. Scenario outline

Adapt to the real flow, 6 to 12 steps. Each step's `line` must point at the real code that does what the caption says.

1. Before: the text is written in the component (show a wrong plural such as "1 items").
2. The component asks for a message by key, with values (message: the call).
3. The translator looks the key up in the active catalog.
4. The locale changes: same key, another catalog answers.
5. Plural rules choose the form for a count.
6. The count appears in the right form (reverse message with the result).
7. Locale formatting: dates, numbers or direction follow the language (`Intl`, or `dir` for right-to-left).
8. Payoff: the component never changed, a language is a new catalog. Mark the catalogs `accent`.

## 4. Trade-offs to cover

Gains (keep the ones that are true for this code):

- A new language is a new file, without changing components.
- Translators work on whole sentences and never touch code.
- Word order, plurals, dates and direction follow the language's own rules.

Costs (keep the ones that are true for this code):

- Every user-facing string needs a key, and keys can go stale or be missing.
- Text length changes by language, so layouts must not assume a width.
- Building sentences from fragments breaks word order, so keep sentences whole.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
