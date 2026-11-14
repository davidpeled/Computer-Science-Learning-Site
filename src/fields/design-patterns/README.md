# Design Patterns

- `categories.ts`: Creational, Structural and Behavioral
- `field.ts`: the manifest (hue 348, raspberry)
- `src/visualization/diagram/` (shared): `DiagramFrame` (participants, relationships, marks, a message in flight, hidden nodes)
- `domain/pattern.ts`: `PatternProfile` (intent, problem, solution, participants, when to use it and when to skip it)
- `src/visualization/diagram/` (shared): `ParticipantDiagram` (renderer) and `DiagramVisualizer` (diagram + caption + controls + code trace)
- `components/pattern-profile.tsx`: the problem → move card, the participants list, and the use / skip lists
- `topics/strategy/`: the first lesson (rock, paper, scissors). It displays and runs the same `rps.ts`, and `scenario.test.ts` checks that every highlighted line really is the line the step talks about
- `topics/_template/`: what `pnpm new:topic design-patterns …` copies (`index.ts`, `scenario.ts`, `lesson.tsx`)

Node positions are percentages of the stage. Lay participants out left to right in the order they call each other.
