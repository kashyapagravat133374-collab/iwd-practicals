import { createContext, useCallback, useContext, useEffect, useState } from "react";

const KEY = "portfolio-theme"; // same key as Practicals 1-4

export function useTheme() {
  const [theme, setTheme] = useState(() => {
    try {
      const stored = localStorage.getItem(KEY);
      if (stored === "light" || stored === "dark") return stored;
    } catch { /* storage blocked */ }
    return "dark";
  });
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try { localStorage.setItem(KEY, theme); } catch { /* ignore */ }
  }, [theme]);
  const toggle = useCallback(() => setTheme((t) => (t === "dark" ? "light" : "dark")), []);
  return { theme, toggle };
}

export const ThemeContext = createContext("dark");
export const useThemeName = () => useContext(ThemeContext);
