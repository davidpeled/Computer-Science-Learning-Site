import { useState } from "react";
import { Panel, Segmented, ToggleChip, type SegmentedOption } from "@cs/design-system";
import { KINDS, SAMPLES, VALIDATORS, runChain, signupFrom, toggleKind, type Answer, type Answers, type Kind } from "./validation";

const FIELD_LABEL: Record<Kind, string> = { email: "Email", password: "Password", age: "Age" };
const answerOptions = (kind: Kind): SegmentedOption<Answer>[] => [
  { value: "good", label: String(SAMPLES[kind].good) },
  { value: "bad", label: String(SAMPLES[kind].bad) },
];

/**
 * The lesson's playground: link the real validators from validator.ts in the order you tap them,
 * submit a signup, and see which link answered and which were never called. Running is instant,
 * so nothing here animates.
 */
export function ValidatorWorkshop() {
  const [order, setOrder] = useState<Kind[]>(["email", "password", "age"]);
  const [answers, setAnswers] = useState<Answers>({ email: "good", password: "bad", age: "bad" });
  const run = runChain(order, signupFrom(answers));

  return (
    <Panel className="p-5 sm:p-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <p className="mb-2 text-sm font-semibold text-ink">Links in the chain, in the order you tap</p>
          <div className="flex flex-wrap gap-2">
            {KINDS.map((kind) => {
              const position = order.indexOf(kind);
              const on = position >= 0;
              return (
                <ToggleChip key={kind} pressed={on} onClick={() => setOrder((current) => toggleKind(current, kind))}>
                  {on && <span className="tabular mr-1.5 text-ink-muted">{position + 1}</span>}
                  {VALIDATORS[kind].className}
                </ToggleChip>
              );
            })}
          </div>
        </div>
        <div className="grid gap-3">
          {KINDS.map((kind) => (
            <div key={kind} className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm text-ink-soft">{FIELD_LABEL[kind]}</span>
              <Segmented
                aria-label={`${FIELD_LABEL[kind]} answer`}
                options={answerOptions(kind)}
                value={answers[kind]}
                onValueChange={(value) => setAnswers((current) => ({ ...current, [kind]: value }))}
              />
            </div>
          ))}
        </div>
      </div>

      <div aria-live="polite" className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="rounded-control bg-surface-sunken px-4 py-2.5">
          <p className="text-xs text-ink-muted">How the form wires it</p>
          <pre className="mt-1 overflow-x-auto font-mono text-xs whitespace-pre text-ink">{run.expression}</pre>
        </div>
        <div className="rounded-control bg-surface-sunken px-4 py-2.5">
          <p className="text-xs text-ink-muted">What happened, link by link</p>
          {run.links.length > 0 ? (
            <ol className="mt-1 grid gap-0.5 font-mono text-xs">
              {run.links.map((link) => (
                <li key={link.className} className={link.reached ? "text-ink" : "text-ink-muted"}>
                  {link.className}: {!link.reached ? "never called" : link.error ? `rejects (${link.error})` : "passes it on"}
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-1 font-mono text-xs text-ink-muted">(no links)</p>
          )}
          <p className="mt-2 border-t border-line pt-2 font-mono text-xs font-semibold text-ink">
            validate() returned: {run.error ?? "undefined (the form is fine)"}
          </p>
        </div>
      </div>
    </Panel>
  );
}
