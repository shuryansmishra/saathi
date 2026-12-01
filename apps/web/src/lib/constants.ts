export const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001";

export const PALETTE = {
  paper: "#FFF8F0",
  cream: "#F5E6D3",
  terracotta: "#C4704B",
  terracottaLight: "#D4906B",
  sage: "#7BA085",
  sageLight: "#9BB8A3",
  ink: "#3D3229",
  inkLight: "#6B5D52",
  darkBg: "#1A1612",
  darkSurface: "#2A2320",
  darkCard: "#332B26",
} as const;

export const MOTION = {
  ease: [0.25, 0.1, 0.25, 1] as const,
  duration: 0.6,
  spring: { type: "spring" as const, stiffness: 100, damping: 20 },
} as const;

export const LANGUAGES = {
  en: "English",
  hi: "हिन्दी",
  gu: "ગુજરાતી",
  ta: "தமிழ்",
  te: "తెలుగు",
  pa: "ਪੰਜਾਬੀ",
} as const;

export type LanguageCode = keyof typeof LANGUAGES;

export const CRISIS_HELPLINES = {
  iCall: "9152987821",
  vandrevala: "1860-2662-345",
  snehi: "044-24640050",
} as const;

export const SPRINT_DURATION_MINUTES = 25;
export const SILENCE_THRESHOLD_MS = 8000;
export const BARGE_IN_TARGET_MS = 300;
