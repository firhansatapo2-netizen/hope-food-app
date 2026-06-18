export type ThemeKey = "hope" | "night" | "shine";

export interface ThemeColors {
  background: string;
  surface: string;
  card: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  text: string;
  textSecondary: string;
  border: string;
  muted: string;
  mutedForeground: string;
  destructive: string;
  success: string;
  warning: string;
  tint: string;
}

export const themes: Record<ThemeKey, ThemeColors> = {
  hope: {
    background: "#0D0D0D",
    surface: "#141414",
    card: "#1C1C1C",
    primary: "#FBBF24",
    primaryForeground: "#000000",
    secondary: "#2A2A2A",
    text: "#FFFFFF",
    textSecondary: "#A0A0A0",
    border: "#2A2A2A",
    muted: "#1C1C1C",
    mutedForeground: "#6B6B6B",
    destructive: "#EF4444",
    success: "#22C55E",
    warning: "#F59E0B",
    tint: "#FBBF24",
  },
  night: {
    background: "#070B14",
    surface: "#0F1623",
    card: "#161E2E",
    primary: "#818CF8",
    primaryForeground: "#FFFFFF",
    secondary: "#1E2A3A",
    text: "#F1F5F9",
    textSecondary: "#94A3B8",
    border: "#1E2A3A",
    muted: "#161E2E",
    mutedForeground: "#475569",
    destructive: "#F87171",
    success: "#4ADE80",
    warning: "#FBBF24",
    tint: "#818CF8",
  },
  shine: {
    background: "#FAFAFA",
    surface: "#FFFFFF",
    card: "#FFFFFF",
    primary: "#D97706",
    primaryForeground: "#FFFFFF",
    secondary: "#F5F5F4",
    text: "#1C1917",
    textSecondary: "#78716C",
    border: "#E7E5E4",
    muted: "#F5F5F4",
    mutedForeground: "#A8A29E",
    destructive: "#DC2626",
    success: "#16A34A",
    warning: "#D97706",
    tint: "#D97706",
  },
};

export const themeNames: Record<ThemeKey, string> = {
  hope: "Hope (เหลือง-ดำ)",
  night: "Night (กลางคืน)",
  shine: "Shine (สว่าง)",
};

const colors = {
  light: {
    text: "#1C1917",
    tint: "#D97706",
    background: "#FAFAFA",
    foreground: "#1C1917",
    card: "#FFFFFF",
    cardForeground: "#1C1917",
    primary: "#D97706",
    primaryForeground: "#FFFFFF",
    secondary: "#F5F5F4",
    secondaryForeground: "#1C1917",
    muted: "#F5F5F4",
    mutedForeground: "#A8A29E",
    accent: "#F5F5F4",
    accentForeground: "#1C1917",
    destructive: "#DC2626",
    destructiveForeground: "#FFFFFF",
    border: "#E7E5E4",
    input: "#E7E5E4",
  },
  radius: 12,
};

export default colors;
