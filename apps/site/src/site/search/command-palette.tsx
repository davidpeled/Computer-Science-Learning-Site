import { BookOpen, FolderOpen, Layers, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { create } from "zustand";
import { Button, Command, Kbd, ModalDialog, cn } from "@cs/design-system";
import type { SearchEntry } from "./search-index";

export const usePalette = create<{ open: boolean; setOpen: (open: boolean) => void }>((set) => ({
  open: false,
  setOpen: (open) => set({ open }),
}));

const kindIcon = { field: Layers, category: FolderOpen, topic: BookOpen } as const;

/**
 * ⌘K / Ctrl+K / "/" search across every field.
 *
 * No open/close animation, on purpose: a palette is opened many times a day and
 * mostly from the keyboard. Instant is the fastest-feeling option.
 */
export function CommandPalette({ entries }: { entries: SearchEntry[] }) {
  const { open, setOpen } = usePalette();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const typing = event.target instanceof HTMLElement && event.target.closest("input, textarea, [contenteditable]");
      if ((event.key === "k" && (event.metaKey || event.ctrlKey)) || (event.key === "/" && !typing)) {
        event.preventDefault();
        setOpen(!usePalette.getState().open);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [setOpen]);

  const groups = useMemo(() => {
    const map = new Map<string, SearchEntry[]>();
    for (const entry of entries) map.set(entry.group, [...(map.get(entry.group) ?? []), entry]);
    return [...map];
  }, [entries]);

  function go(href: string) {
    setOpen(false);
    setQuery("");
    navigate(href);
  }

  return (
    <ModalDialog open={open} onOpenChange={setOpen} label="Search lessons">
      <Command label="Search lessons" loop>
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search aria-hidden className="size-4 shrink-0 text-ink-muted" />
          <Command.Input
            value={query}
            onValueChange={setQuery}
            placeholder="Search fields and lessons"
            className="h-13 w-full bg-transparent text-base text-ink outline-none placeholder:text-ink-muted"
          />
          <Kbd>Esc</Kbd>
        </div>
        <Command.List className="max-h-[min(60vh,26rem)] overflow-y-auto overscroll-contain p-2">
          <Command.Empty className="px-3 py-8 text-center text-sm text-ink-muted">
            Nothing matches “{query}”. Try a broader word.
          </Command.Empty>
          {groups.map(([group, items]) => (
            <Command.Group
              key={group}
              heading={group}
              className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:pb-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:text-ink-muted"
            >
              {items.map((entry) => {
                const Icon = kindIcon[entry.kind];
                return (
                  <Command.Item
                    key={entry.id}
                    value={entry.id}
                    keywords={[entry.title, entry.hint, ...entry.keywords]}
                    onSelect={() => go(entry.href)}
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-control px-3 py-2.5",
                      "data-[selected=true]:bg-surface-sunken",
                    )}
                  >
                    <Icon aria-hidden className="mt-0.5 size-4 shrink-0" style={{ color: `oklch(0.6 0.17 ${entry.hue})` }} />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-ink">{entry.title}</span>
                      <span className="block truncate text-xs text-ink-muted">{entry.hint}</span>
                    </span>
                  </Command.Item>
                );
              })}
            </Command.Group>
          ))}
        </Command.List>
      </Command>
    </ModalDialog>
  );
}

export function SearchButton({ className }: { className?: string }) {
  const setOpen = usePalette((s) => s.setOpen);
  return (
    <Button intent="secondary" size="sm" onClick={() => setOpen(true)} className={cn("gap-2.5 pr-1.5 text-ink-muted", className)}>
      <Search aria-hidden />
      <span className="hidden sm:inline">Search</span>
      <Kbd className="hidden sm:inline-flex">⌘K</Kbd>
    </Button>
  );
}
