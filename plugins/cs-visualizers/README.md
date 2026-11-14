# cs-visualizers

Ask your AI assistant to **visualize a computer science concept as it applied it in your code**, and get one self-contained HTML page in the CS learning site's style: a step-by-step player, narrated in plain language, tied to your real classes and lines.

> "Show me how the factory you added works."
>
> "Recap this PR as a presentation."

## Install

Claude Code:

```
/plugin marketplace add <owner>/<repo>
/plugin install cs-visualizers@cs-learning-site
```

GitHub Copilot CLI:

```
copilot plugin marketplace add <owner>/<repo>
copilot plugin install cs-visualizers@cs-learning-site
```

## Skills

- `visualize-concept`: works for any concept in a change.
- `pr-recap`: turns a whole pull request into one slide deck: summary, file-by-file map, the flow through the code that was already there, and one visualization per concept the PR uses (it calls on the concept skills below).
- `visualize-<concept>`: one per lesson on the site (design patterns, algorithms, data structures), with the concept's roles and scenario outline built in.

Open `kit/examples/factory-dashboard.html` to see what a finished page looks like, and `kit/examples/pr-recap.html` for a finished PR recap deck.

The skills and the `kit/` folder are maintained in the repository's `plugins/` folder. See `docs/VISUALIZER-SKILLS.md` there.
