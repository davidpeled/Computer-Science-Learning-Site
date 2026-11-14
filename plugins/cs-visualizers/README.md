# cs-visualizers

Ask your AI assistant to **visualize a computer science concept as it applied it in your code**, and get one self-contained HTML page in the CS learning site's style: a step-by-step player, narrated in plain language, tied to your real classes and lines.

> "Show me how the factory you added works."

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
- `visualize-<concept>`: one per lesson on the site (design patterns, algorithms, data structures), with the concept's roles and scenario outline built in.

Open `kit/examples/factory-dashboard.html` in a browser to see what a finished page looks like.

The skills and the `kit/` folder are maintained in the repository's `plugins/` folder. See `docs/VISUALIZER-SKILLS.md` there.
