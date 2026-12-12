import { useState } from "react";
import { Segmented, cn } from "@cs/design-system";
import { QUESTIONS, type RiceQuestion } from "./questions";

type Answer = "undecidable" | "decidable";
const OPTIONS = [
  { value: "undecidable" as const, label: "Undecidable" },
  { value: "decidable" as const, label: "Decidable" },
];

function Question({ item }: { item: RiceQuestion }) {
  const [answer, setAnswer] = useState<Answer | "">("");
  const right = answer !== "" && (answer === "decidable") === item.decidable;
  return (
    <li className="flex flex-col gap-3 rounded-panel bg-surface p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-ink">{item.question}</p>
        <Segmented<Answer | ""> aria-label={item.question} options={OPTIONS} value={answer} onValueChange={setAnswer} />
      </div>
      <p aria-live="polite" className={cn("text-sm", answer === "" ? "sr-only" : "text-ink-soft")}>
        {answer === "" ? "" : `${right ? "Right" : "Not quite"}: ${item.decidable ? "decidable" : "undecidable"}. ${item.why}`}
      </p>
    </li>
  );
}

/** For each question about a program, the reader says decidable or not, and sees why. */
export function RiceQuiz() {
  return (
    <ul className="flex flex-col gap-3 rounded-stage bg-surface-sunken p-4 sm:p-6" aria-label="Does Rice's theorem apply?">
      {QUESTIONS.map((item) => (
        <Question key={item.id} item={item} />
      ))}
    </ul>
  );
}
