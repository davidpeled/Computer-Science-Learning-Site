import { site } from "../config";

/** Three ascending bars: a list, mid-way through being put in order. */
export function Wordmark() {
  return (
    <span className="inline-flex items-center gap-2.5 text-[1.0625rem] font-bold tracking-(--tracking-heading) text-ink">
      <svg viewBox="0 0 20 20" className="size-5" aria-hidden>
        <rect x="1" y="11" width="5" height="8" rx="1.5" className="fill-viz-settled" />
        <rect x="7.5" y="6" width="5" height="13" rx="1.5" className="fill-viz-focus" />
        <rect x="14" y="1" width="5" height="18" rx="1.5" className="fill-accent" />
      </svg>
      {site.name}
    </span>
  );
}
