import { useCallback, useEffect, useState } from "react";

export type ThemePreference = "system" | "light" | "dark";

// Keep the key and logic in sync with the inline script in index.html.
const STORAGE_KEY = "theme";
const DARK_QUERY = "(prefers-color-scheme: dark)";

function readPreference(): ThemePreference {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "light" || stored === "dark") return stored;
  } catch {
    // Storage unavailable (e.g. privacy mode): fall back to the system theme.
  }
  return "system";
}

function applyTheme(dark: boolean) {
  const root = document.documentElement;
  root.classList.toggle("dark", dark);
  root.style.colorScheme = dark ? "dark" : "light";
}

/**
 * Follows the operating system's light/dark setting unless the user has
 * picked one explicitly, in which case that choice is saved and used.
 */
export function useTheme() {
  const [preference, setPreferenceState] =
    useState<ThemePreference>(readPreference);

  useEffect(() => {
    const media = window.matchMedia(DARK_QUERY);
    const update = () =>
      applyTheme(
        preference === "dark" || (preference === "system" && media.matches),
      );
    update();
    if (preference !== "system") return;
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [preference]);

  const setPreference = useCallback((next: ThemePreference) => {
    try {
      if (next === "system") localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Not persisted, but still applied for this visit.
    }
    setPreferenceState(next);
  }, []);

  return { preference, setPreference };
}
