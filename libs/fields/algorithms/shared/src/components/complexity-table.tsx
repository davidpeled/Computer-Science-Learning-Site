import { cn } from "@cs/design-system";
import type { Complexity } from "../domain/complexity";

/** Cost of an algorithm at a glance. Values are code, so they use the mono face. */
export function ComplexityTable({ complexity, className }: { complexity: Complexity; className?: string }) {
  const rows: [string, string][] = [
    ["Best case", complexity.time.best],
    ["Average case", complexity.time.average],
    ["Worst case", complexity.time.worst],
    ["Extra memory", complexity.space],
  ];
  const traits = [
    complexity.stable !== undefined && (complexity.stable ? "Stable" : "Not stable"),
    complexity.inPlace !== undefined && (complexity.inPlace ? "In place" : "Needs extra space"),
  ].filter(Boolean) as string[];

  return (
    <div className={cn("max-w-md overflow-hidden rounded-panel bg-surface shadow-sm", className)}>
      <table className="w-full text-sm">
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label} className="border-b border-line last:border-0">
              <th scope="row" className="px-4 py-2.5 text-left font-medium text-ink-soft">
                {label}
              </th>
              <td className="px-4 py-2.5 text-right font-mono text-ink">{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {traits.length > 0 && (
        <p className="border-t border-line bg-surface-sunken px-4 py-2 text-xs text-ink-muted">{traits.join(" and ")}</p>
      )}
    </div>
  );
}
