import { lineRange, createRecorder, diagramFrame, type DiagramFrame, type Timeline } from "@cs/visualization";

/** Line numbers refer to tokens.ts, the file the lesson displays and runs. */
const LINES = { tokens: lineRange(2, 6), variant: lineRange(8, 8), button: lineRange(10, 17), color: lineRange(12, 12), colors: lineRange(12, 13) };

export function record(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "checkout", label: "CheckoutScreen", kind: "client", x: 14, y: 22, members: ["button: royalblue"] },
      { id: "settings", label: "SettingsScreen", kind: "client", x: 14, y: 78, members: ["button: dodgerblue"] },
      { id: "button", label: "Button", kind: "class", x: 52, y: 50, members: ["variant", "buttonStyle()"] },
      { id: "tokens", label: "tokens", kind: "object", x: 88, y: 50, members: ["color.primary: royalblue", "space.md: 16", "radius.md: 6"] },
    ],
    [
      { id: "checkout-button", from: "checkout", to: "button", kind: "uses" },
      { id: "settings-button", from: "settings", to: "button", kind: "uses" },
      { id: "button-tokens", from: "button", to: "tokens", kind: "uses" },
    ],
  );

  frame.hidden = ["button", "tokens"];
  frame.marks = { checkout: "focus", settings: "focus" };
  rec.step(frame, "Without a design system each screen picks its own blue. They look almost the same today, but one is royalblue and the other dodgerblue, a difference nobody noticed.");

  frame.hidden = ["button"];
  frame.marks = { tokens: "focus" };
  rec.step(frame, "First, write each design decision down once, with a name: the primary color, the spacing, the corner radius. These are design tokens.", LINES.tokens);

  frame.hidden = [];
  frame.marks = { button: "focus", tokens: "settled", "button-tokens": "focus" };
  frame.message = { edge: "button-tokens", label: "color.primary" };
  rec.step(frame, "Second, build a Button that reads the tokens. It never contains a raw color or a magic number.", LINES.button);

  frame.marks = { checkout: "focus", settings: "focus", button: "settled", "checkout-button": "focus", "settings-button": "focus" };
  frame.message = { edge: "checkout-button", label: 'variant: "primary"' };
  rec.step(frame, "Third, screens use the Button and only say what they mean: a primary action. They do not choose colors.", LINES.variant);

  frame.marks = { settings: "focus", button: "focus", "settings-button": "focus", "button-tokens": "focus" };
  frame.message = { edge: "settings-button", label: 'variant: "danger"' };
  rec.step(frame, "A variant picks a different token for the same Button. Danger looks up color.danger, so every danger button matches.", LINES.color);

  frame.marks = { checkout: "settled", settings: "settled", button: "settled", tokens: "settled" };
  frame.message = undefined;
  rec.step(frame, "Now both screens are guaranteed to look the same, because the same two lines of code decide what a button looks like.", LINES.colors);

  frame.marks = { tokens: "change", "button-tokens": "focus" };
  rec.step(frame, "The brand changes. Edit color.primary in the tokens, one line.", LINES.tokens);

  frame.marks = { tokens: "change", button: "change", checkout: "change", settings: "change" };
  rec.step(frame, "Every Button, and so every screen, updates. Nobody searched the code for blue.", LINES.color);

  frame.marks = { checkout: "settled", settings: "settled", button: "accent", tokens: "accent" };
  rec.step(frame, "A design system is a chain: tokens hold the decisions, components apply them, screens just use components.", LINES.tokens);

  return rec.done();
}
