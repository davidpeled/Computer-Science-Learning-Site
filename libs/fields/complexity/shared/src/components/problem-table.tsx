import type { ReactNode } from "react";
import { cn } from "@cs/design-system";

export interface ProblemTableProps {
  /** Column titles, such as ["Problem", "The question", "Where it sits"]. */
  head: string[];
  /** One row per problem; the first cell is the row's header. */
  rows: ReactNode[][];
  className?: string;
}

/** A plain table in the lesson style: problems and what is known about them, classes and what they allow. */
export function ProblemTable({ head, rows, className }: ProblemTableProps) {
  return (
    <div className={cn("overflow-x-auto rounded-panel bg-surface shadow-sm", className)}>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-line">
            {head.map((title) => (
              <th key={title} scope="col" className="px-4 py-2.5 text-left font-medium text-ink-soft">
                {title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([first, ...rest], index) => (
            <tr key={index} className="border-b border-line last:border-0">
              <th scope="row" className="px-4 py-2.5 text-left align-top font-semibold whitespace-nowrap text-ink">
                {first}
              </th>
              {rest.map((cell, column) => (
                <td key={column} className="px-4 py-2.5 align-top text-ink-soft">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
