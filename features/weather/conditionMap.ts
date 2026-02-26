export type ConditionId =
  | "CLEAR"
  | "PARTLY_CLOUDY"
  | "CLOUDY"
  | "FOG"
  | "DRIZZLE"
  | "RAIN"
  | "STORM"
  | "SNOW"
  | "UNKNOWN";

export type ConditionVisual = {
  id: ConditionId;
  icon: string;
  heroKey?: string;
  gradient: [string, string];
};

type ConditionConfig = {
  id: ConditionId;
  icon: string;
  heroKey?: string;
  gradientDark: [string, string];
  gradientLight: [string, string];
};

const CONDITIONS: Record<ConditionId, ConditionConfig> = {
  CLEAR: {
    id: "CLEAR",
    icon: "sunny",
    gradientDark: ["#0f172a", "#22c55e"],
    gradientLight: ["#fef3c7", "#fbbf24"],
  },
  PARTLY_CLOUDY: {
    id: "PARTLY_CLOUDY",
    icon: "partly-cloudy",
    gradientDark: ["#0f172a", "#38bdf8"],
    gradientLight: ["#dbeafe", "#60a5fa"],
  },
  CLOUDY: {
    id: "CLOUDY",
    icon: "cloudy",
    gradientDark: ["#020617", "#64748b"],
    gradientLight: ["#e2e8f0", "#94a3b8"],
  },
  FOG: {
    id: "FOG",
    icon: "fog",
    gradientDark: ["#020617", "#94a3b8"],
    gradientLight: ["#f1f5f9", "#cbd5e1"],
  },
  DRIZZLE: {
    id: "DRIZZLE",
    icon: "drizzle",
    gradientDark: ["#0f172a", "#38bdf8"],
    gradientLight: ["#e0f2fe", "#7dd3fc"],
  },
  RAIN: {
    id: "RAIN",
    icon: "rain",
    gradientDark: ["#020617", "#2563eb"],
    gradientLight: ["#dbeafe", "#3b82f6"],
  },
  STORM: {
    id: "STORM",
    icon: "storm",
    gradientDark: ["#020617", "#4f46e5"],
    gradientLight: ["#e0e7ff", "#6366f1"],
  },
  SNOW: {
    id: "SNOW",
    icon: "snow",
    gradientDark: ["#0f172a", "#e5e7eb"],
    gradientLight: ["#f8fafc", "#e2e8f0"],
  },
  UNKNOWN: {
    id: "UNKNOWN",
    icon: "na",
    gradientDark: ["#020617", "#1e293b"],
    gradientLight: ["#f1f5f9", "#cbd5e1"],
  },
};

export function mapWmoToCondition(code: number, mode: "light" | "dark" = "dark"): ConditionVisual {
  let config: ConditionConfig;
  
  if (code === 0) config = CONDITIONS.CLEAR;
  else if (code === 1 || code === 2) config = CONDITIONS.PARTLY_CLOUDY;
  else if (code === 3) config = CONDITIONS.CLOUDY;
  else if (code === 45 || code === 48) config = CONDITIONS.FOG;
  else if (code === 51 || code === 53 || code === 55) config = CONDITIONS.DRIZZLE;
  else if (
    code === 61 ||
    code === 63 ||
    code === 65 ||
    code === 80 ||
    code === 81 ||
    code === 82
  ) config = CONDITIONS.RAIN;
  else if (code === 95 || code === 96 || code === 99) config = CONDITIONS.STORM;
  else if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) config = CONDITIONS.SNOW;
  else config = CONDITIONS.UNKNOWN;

  return {
    id: config.id,
    icon: config.icon,
    heroKey: config.heroKey,
    gradient: mode === "dark" ? config.gradientDark : config.gradientLight,
  };
}
