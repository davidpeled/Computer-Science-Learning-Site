/** The check shown beside the player. timeline.test.ts runs this exact text on the lesson's data. */
export const EVERY_SOURCE = `// ∀x (Admin(x) → Mfa(x)): every admin has two-factor sign-in.
function everyAdminHasMfa(users: User[]): User | null {
  for (const x of users) {
    const ok = !x.admin || x.mfa; // Admin(x) → Mfa(x)
    if (!ok) return x; // a counterexample: the claim is false
  }
  return null; // no counterexample: true for every x
}

// The same check, with the array methods:
//   users.every((x) => !x.admin || x.mfa)`;
