"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";

type Theme = "light" | "dark";

const DEFAULT_HUE = 250;

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
  hue: number;
  setHue: (hue: number) => void;
  resetHue: () => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: "light",
  toggleTheme: () => {},
  setTheme: () => {},
  hue: DEFAULT_HUE,
  setHue: () => {},
  resetHue: () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("light");
  const [hue, setHueState] = useState<number>(DEFAULT_HUE);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") as Theme | null;
    if (savedTheme === "dark" || savedTheme === "light") {
      setThemeState(savedTheme);
      document.documentElement.classList.toggle("dark", savedTheme === "dark");
    } else {
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      const initial: Theme = prefersDark ? "dark" : "light";
      setThemeState(initial);
      document.documentElement.classList.toggle("dark", initial === "dark");
    }

    const savedHue = Number(localStorage.getItem("hue"));
    const validHue = Number.isFinite(savedHue) && localStorage.getItem("hue") !== null
      ? Math.max(0, Math.min(360, Math.round(savedHue)))
      : DEFAULT_HUE;
    setHueState(validHue);
    document.documentElement.style.setProperty("--hue", String(validHue));
  }, []);

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    localStorage.setItem("theme", newTheme);
    document.documentElement.classList.toggle("dark", newTheme === "dark");
  };

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  const setHue = (nextHue: number) => {
    const clamped = Math.max(0, Math.min(360, Math.round(nextHue)));
    setHueState(clamped);
    localStorage.setItem("hue", String(clamped));
    document.documentElement.style.setProperty("--hue", String(clamped));
  };

  const resetHue = () => setHue(DEFAULT_HUE);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme, hue, setHue, resetHue }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
