/** A design system: decisions live in tokens, components read the tokens, screens use the components. */
export const tokens = {
  color: { primary: "royalblue", danger: "crimson", onColor: "white" },
  space: { sm: 8, md: 16 },
  radius: { md: 6 },
} as const;

export type ButtonVariant = "primary" | "danger";

export function buttonStyle(variant: ButtonVariant): Record<string, string | number> {
  return {
    background: tokens.color[variant],
    color: tokens.color.onColor,
    padding: `${tokens.space.sm}px ${tokens.space.md}px`,
    borderRadius: tokens.radius.md,
  };
}
