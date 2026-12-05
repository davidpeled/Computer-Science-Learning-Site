import { cn } from "@cs/design-system";
import { costAt, formatCount, type GrowthCurve } from "../domain/growth-frame";

/** A count as text that stays short: exact up to a trillion, then as a power of ten. */
export function shortCount(value: number): string {
  if (!Number.isFinite(value)) return "> 10³⁰⁸";
  if (value < 1e12) return formatCount(value);
  const power = Math.floor(Math.log10(value));
  const lead = Math.round((value / 10 ** power) * 10) / 10;
  return lead === 1 ? `10${superscript(power)}` : `${lead} × 10${superscript(power)}`;
}

const SUPERSCRIPT = "⁰¹²³⁴⁵⁶⁷⁸⁹";
function superscript(value: number): string {
  return String(value)
    .split("")
    .map((digit) => SUPERSCRIPT[Number(digit)])
    .join("");
}

export interface GrowthTableProps {
  /** One row per curve. The first column shows its label. */
  rows: GrowthCurve[];
  /** The input sizes, one column each. */
  sizes: number[];
  /** Column header over the curve labels, such as "Steps". */
  title?: string;
  /** A row to emphasize: the class the lesson is about. */
  highlight?: string;
  /** Rounds counts up to whole steps (a run cannot take 3.3 steps). */
  whole?: boolean;
  className?: string;
}

/** How many steps each class takes at a few input sizes. Values are counts, so they use tabular figures. */
export function GrowthTable({ rows, sizes, title = "Steps", highlight, whole = true, className }: GrowthTableProps) {
  return (
    <div className={cn("overflow-x-auto rounded-panel bg-surface shadow-sm", className)}>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-line">
            <th scope="col" className="px-4 py-2.5 text-left font-medium text-ink-soft">
              {title}
            </th>
            {sizes.map((n) => (
              <th key={n} scope="col" className="tabular px-4 py-2.5 text-right font-medium whitespace-nowrap text-ink-soft">
                n = {formatCount(n)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className={cn("border-b border-line last:border-0", row.id === highlight && "bg-accent-soft")}>
              <th scope="row" className="px-4 py-2.5 text-left font-mono font-semibold whitespace-nowrap text-ink">
                {row.label}
              </th>
              {sizes.map((n) => {
                const value = costAt(row, n);
                return (
                  <td key={n} className="tabular px-4 py-2.5 text-right font-mono whitespace-nowrap text-ink">
                    {shortCount(whole ? Math.ceil(value - 1e-9) : value)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
