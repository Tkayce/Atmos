import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

const THEME_STORAGE_KEY = "@atmos_theme_mode";

export type ThemeMode = "light" | "dark";

type ThemeColors = {
  background: string;
  backgroundSecondary: string;
  cardBackground: string;
  cardBorder: string;
  text: string;
  textSecondary: string;
  textTertiary: string;
  primary: string;
  primaryMuted: string;
  accent: string;
  accentMuted: string;
  danger: string;
  dangerMuted: string;
  success: string;
  glassBackground: string;
  glassBorder: string;
  inputBackground: string;
  inputBorder: string;
  placeholder: string;
};

type ThemeBase = {
  mode: "light" | "dark";
  colors: ThemeColors;
  blur: {
    intensity: number;
    tint: "light" | "dark";
  };
};

export type AtmosTheme = ThemeBase & {
  themeMode: ThemeMode;
  toggleTheme: () => void;
};

const lightTheme: ThemeBase = {
  mode: "light",
  colors: {
    background: "#f8fafc",
    backgroundSecondary: "#e2e8f0",
    cardBackground: "rgba(255, 255, 255, 0.7)",
    cardBorder: "rgba(0, 0, 0, 0.08)",
    text: "#0f172a",
    textSecondary: "#475569",
    textTertiary: "#64748b",
    primary: "#0ea5e9",
    primaryMuted: "rgba(14, 165, 233, 0.1)",
    accent: "#0ea5e9",
    accentMuted: "rgba(14, 165, 233, 0.15)",
    danger: "#ef4444",
    dangerMuted: "rgba(239, 68, 68, 0.1)",
    success: "#22c55e",
    glassBackground: "rgba(255, 255, 255, 0.15)",
    glassBorder: "rgba(0, 0, 0, 0.1)",
    inputBackground: "rgba(255, 255, 255, 0.8)",
    inputBorder: "rgba(0, 0, 0, 0.12)",
    placeholder: "#94a3b8",
  },
  blur: {
    intensity: 50,
    tint: "light",
  },
};

const darkTheme: ThemeBase = {
  mode: "dark",
  colors: {
    background: "#020617",
    backgroundSecondary: "#0f172a",
    cardBackground: "rgba(15, 23, 42, 0.5)",
    cardBorder: "rgba(255, 255, 255, 0.1)",
    text: "#f8fafc",
    textSecondary: "#cbd5e1",
    textTertiary: "#94a3b8",
    primary: "#38bdf8",
    primaryMuted: "rgba(56, 189, 248, 0.15)",
    accent: "#38bdf8",
    accentMuted: "rgba(56, 189, 248, 0.2)",
    danger: "#ef4444",
    dangerMuted: "rgba(239, 68, 68, 0.2)",
    success: "#22c55e",
    glassBackground: "rgba(255, 255, 255, 0.05)",
    glassBorder: "rgba(255, 255, 255, 0.1)",
    inputBackground: "rgba(255, 255, 255, 0.05)",
    inputBorder: "rgba(255, 255, 255, 0.1)",
    placeholder: "#64748b",
  },
  blur: {
    intensity: 40,
    tint: "dark",
  },
};

const ThemeContext = createContext<AtmosTheme | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeMode, setThemeMode] = useState<ThemeMode>("light");

  useEffect(() => {
    AsyncStorage.getItem(THEME_STORAGE_KEY).then((stored) => {
      if (stored === "light" || stored === "dark") {
        setThemeMode(stored);
      }
    });
  }, []);

  const toggleTheme = () => {
    setThemeMode((current) => {
      const next: ThemeMode = current === "light" ? "dark" : "light";
      AsyncStorage.setItem(THEME_STORAGE_KEY, next);
      return next;
    });
  };

  const effectiveMode = themeMode;

  const value: AtmosTheme = useMemo(() => {
    const base = effectiveMode === "dark" ? darkTheme : lightTheme;
    return {
      ...base,
      themeMode,
      toggleTheme,
    };
  }, [effectiveMode, themeMode]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAtmosTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useAtmosTheme must be used within a ThemeProvider");
  }
  return ctx;
}
