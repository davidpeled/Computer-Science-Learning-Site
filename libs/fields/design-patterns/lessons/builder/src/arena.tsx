import { useState } from "react";
import { Panel, Segmented, ToggleChip, type SegmentedOption } from "@cs/design-system";
import { DEFAULT_OPTIONS, buildSearch, type SearchOptions } from "./search-options";

const SORT_OPTIONS: SegmentedOption<SearchOptions["sort"]>[] = [
  { value: "none", label: "No sort" },
  { value: "price-asc", label: "Cheapest first" },
  { value: "price-desc", label: "Priciest first" },
];
const LIMIT_OPTIONS: SegmentedOption<SearchOptions["limit"]>[] = [
  { value: "default", label: "Default" },
  { value: "10", label: "10" },
  { value: "0", label: "0 (invalid)" },
];
const FILTERS: { key: "cheap" | "shoes" | "inStock"; label: string }[] = [
  { key: "cheap", label: "Under $50" },
  { key: "shoes", label: 'Name has "shoe"' },
  { key: "inStock", label: "In stock" },
];

/**
 * The lesson's playground: every switch is one call on the real SearchQueryBuilder from
 * search-query.ts. Building is instant, so nothing here animates.
 */
export function SearchWorkshop() {
  const [options, setOptions] = useState<SearchOptions>(DEFAULT_OPTIONS);
  const built = buildSearch(options);
  const set = (patch: Partial<SearchOptions>) => setOptions((current) => ({ ...current, ...patch }));

  return (
    <Panel className="p-5 sm:p-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <p className="mb-2 text-sm font-semibold text-ink">Details to add to the builder</p>
          <div className="flex flex-wrap gap-2">
            {FILTERS.map(({ key, label }) => (
              <ToggleChip key={key} pressed={options[key]} onClick={() => set({ [key]: !options[key] })}>
                {label}
              </ToggleChip>
            ))}
          </div>
        </div>
        <div className="grid gap-3">
          <Segmented aria-label="Sort order" options={SORT_OPTIONS} value={options.sort} onValueChange={(sort) => set({ sort })} />
          <Segmented aria-label="Limit" options={LIMIT_OPTIONS} value={options.limit} onValueChange={(limit) => set({ limit })} />
        </div>
      </div>

      <div aria-live="polite" className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="rounded-control bg-surface-sunken px-4 py-2.5">
          <p className="text-xs text-ink-muted">What the page writes</p>
          <pre className="mt-1 overflow-x-auto font-mono text-xs whitespace-pre text-ink">{built.expression}</pre>
        </div>
        <div className="rounded-control bg-surface-sunken px-4 py-2.5">
          <p className="text-xs text-ink-muted">{built.error ? "build() refused" : "The query it builds, as SQL"}</p>
          <pre className="mt-1 overflow-x-auto font-mono text-xs whitespace-pre text-ink">{built.error ?? built.sql}</pre>
        </div>
      </div>
    </Panel>
  );
}
