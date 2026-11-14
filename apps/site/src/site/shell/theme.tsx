import { Monitor, Moon, Sun } from "lucide-react";
import { useEffect } from "react";
import { create } from "zustand";
import { Button, Tooltip } from "@cs/design-system";

/**
 * Theme preference: "system" follows the OS, or the reader can pin light/dark.
 * The inline script in index.html applies the saved choice before first paint;
 * this store keeps it in sync afterwards. Storage key must match that script.
 */
const STORAGE_KEY = "theme";
const ORDER = ["system", "light", "dark"] as const;
export type ThemePreference = (typeof ORDER)[number];

function readSaved(): ThemePreference {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return ORDER.includes(saved as ThemePreference) ? (saved as ThemePreference) : "system";
  } catch {
    return "system";
  }
}

const darkQuery = () => window.matchMedia("(prefers-color-scheme: dark)");

function apply(preference: ThemePreference) {
  const dark = preference === "dark" || (preference === "system" && darkQuery().matches);
  // Theme changes swap instantly: animating every color on the page at once looks like a glitch.
  const root = document.documentElement;
  root.classList.add("theme-switching");
  root.dataset.theme = dark ? "dark" : "light";
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("theme-switching")));
}

export const useTheme = create<{ preference: ThemePreference; setPreference: (p: ThemePreference) => void }>((set) => ({
  preference: readSaved(),
  setPreference(preference) {
    try {
      localStorage.setItem(STORAGE_KEY, preference);
    } catch {
      // Private mode or blocked storage: the choice still applies for this visit.
    }
    apply(preference);
    set({ preference });
  },
}));

/** Mount once: follows OS changes while the preference is "system". */
export function ThemeSync() {
  const preference = useTheme((s) => s.preference);
  useEffect(() => {
    apply(preference);
    if (preference !== "system") return;
    const query = darkQuery();
    const onChange = () => apply("system");
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, [preference]);
  return null;
}

const meta = {
  system: { icon: Monitor, label: "Theme: match system" },
  light: { icon: Sun, label: "Theme: light" },
  dark: { icon: Moon, label: "Theme: dark" },
} as const;

export function ThemeToggle() {
  const { preference, setPreference } = useTheme();
  const { icon: Icon, label } = meta[preference];
  const next = ORDER[(ORDER.indexOf(preference) + 1) % ORDER.length]!;

  return (
    <Tooltip content={label} side="bottom">
      <Button intent="ghost" size="icon" aria-label={`${label}. Switch to ${next}.`} onClick={() => setPreference(next)}>
        <Icon aria-hidden />
      </Button>
    </Tooltip>
  );
}
