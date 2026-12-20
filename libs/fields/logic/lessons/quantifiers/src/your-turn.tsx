import { useState } from "react";
import { ToggleChip } from "@cs/design-system";
import { Stage, type VizMark } from "@cs/visualization";
import { truthCellKey, truthTableFrame, TruthTableViewStatic } from "@cs/logic-shared";
import { FACTS, USERS } from "./lesson-data";
import { bodyOf, counterexample, FACTS_TABLE, factsValues, type Facts } from "./timeline";

/** The reader changes who is an admin and who has two-factor sign-in, and watches both claims update. */
export function YourTurn() {
  const [facts, setFacts] = useState<Facts>(FACTS);
  const flip = (user: (typeof USERS)[number], key: "admin" | "mfa") => setFacts({ ...facts, [user]: { ...facts[user], [key]: !facts[user][key] } });
  const against = counterexample(facts);
  const witness = USERS.find((user) => facts[user].admin && !facts[user].mfa) ?? null;
  const admins = USERS.filter((user) => facts[user].admin);
  const cellMarks = Object.fromEntries(USERS.map((user, r) => [truthCellKey(r, "body"), (bodyOf(facts, user) ? "settled" : "change") as VizMark]));
  const frame = truthTableFrame(FACTS_TABLE, {
    values: factsValues(facts),
    cellMarks,
    columnMarks: { body: "accent" },
    verdict: against ? { holds: false, text: `∀ is false: ${against} is a counterexample` } : { holds: true, text: admins.length === 0 ? "∀ is true: there are no admins at all" : "∀ is true for every x" },
  });

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 rounded-stage bg-surface-sunken p-5 sm:px-8">
        {USERS.map((user) => (
          <div key={user} className="flex flex-wrap items-center gap-2" role="group" aria-label={user}>
            <span className="w-10 text-sm font-semibold text-ink">{user}</span>
            <ToggleChip pressed={facts[user].admin} onClick={() => flip(user, "admin")}>
              Admin
            </ToggleChip>
            <ToggleChip pressed={facts[user].mfa} onClick={() => flip(user, "mfa")}>
              Two-factor
            </ToggleChip>
          </div>
        ))}
      </div>
      <Stage className="flex items-center justify-center">
        <TruthTableViewStatic shape={FACTS_TABLE} frame={frame} />
      </Stage>
      <p aria-live="polite" className="text-sm text-ink">
        ∀x (Admin(x) → Mfa(x)) is <strong>{against ? "false" : "true"}</strong>, and its negation ∃x (Admin(x) ∧ ¬Mfa(x)) is{" "}
        <strong>{witness ? "true" : "false"}</strong>
        {witness ? `, with ${witness} as the witness.` : "."}
      </p>
    </div>
  );
}
