---
name: visualize-__SLUG__
description: Use when the user asks to visualize, explain or prove the cost of code you wrote or changed and it is __TITLE__, for example "show me why the __TITLE_LOWER__ you wrote scales the way it does". Produces a self-contained HTML page in the CS learning site's style that runs the user's real code on growing inputs, counts the work, and plots it against the complexity classes. TODO: add the code shapes where this class usually shows up.
---

# Visualize: __TITLE__ (complexity)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to __TITLE__. The site's lesson ("__FIELD_TITLE__ / __TITLE__") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `__HUE__`, `{{FIELD_NAME}}` = `__FIELD_TITLE__`, `{{CONCEPT_NAME}}` = `__TITLE__`, scenario `kind` = `"growth"`.

## 1. Confirm the class

TODO: the code shapes that cause this class, and the ones that look like it but are not.

## 2. Choose the unit and the sizes

TODO: what one cell of the grid stands for (a comparison, a call, a slot of memory) and which three or four input sizes to run.

## 3. Scenario outline

1. TODO: the first run, filled cell by cell, with the code line that does the work.
2. TODO: the bigger runs, one step each, each landing as a dot.
3. TODO: the class curve in `accent` through the dots, with a neighbor class for contrast.

## 4. Cost to mention

TODO: what the class means at real sizes for this code, and what would move it to a better class.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
