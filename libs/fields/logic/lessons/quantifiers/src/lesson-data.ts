/** The domain: the users of a small team. */
export const USERS = ["Ana", "Ben", "Cy", "Dee"] as const;
export type User = (typeof USERS)[number];

/** Two predicates on users, as data: Admin(x) and Mfa(x) ("x has two-factor sign-in"). */
export const FACTS: Record<User, { admin: boolean; mfa: boolean }> = {
  Ana: { admin: true, mfa: true },
  Ben: { admin: false, mfa: false },
  Cy: { admin: true, mfa: false },
  Dee: { admin: false, mfa: true },
};

/** Pull requests, and who reviewed each: Reviewed(y, x), "person y reviewed pull request x". */
export const PULLS = ["#1", "#2", "#3", "#4"] as const;
export type Pull = (typeof PULLS)[number];
export const REVIEWERS = ["Ana", "Ben", "Cy"] as const;
export type Reviewer = (typeof REVIEWERS)[number];
export const REVIEWED: Record<Pull, readonly Reviewer[]> = {
  "#1": ["Ana", "Ben"],
  "#2": ["Ben"],
  "#3": ["Cy"],
  "#4": ["Ana", "Cy"],
};
