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
    background: "#FFFBF0",
    surface: "#FFFFFF",
    card: "#FFFFFF",
    primary: "#FBBF24",
    primaryForeground: "#000000",
    secondary: "#FEF3C7",
    text: "#1C1C1C",
    textSecondary: "#6B7280",
    border: "#FDE68A",
    muted: "#FEF9E7",
    mutedForeground: "#9CA3AF",
    destructive: "#EF4444",
    success: "#22C55E",
    warning: "#F59E0B",
    tint: "#FBBF24",
  },
  night: {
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
  shine: {
    background: "#FFFFFF",
    surface: "#F9FAFB",
    card: "#FFFFFF",
    primary: "#F59E0B",
    primaryForeground: "#FFFFFF",
    secondary: "#F3F4F6",
    text: "#111827",
    textSecondary: "#6B7280",
    border: "#E5E7EB",
    muted: "#F9FAFB",
    mutedForeground: "#9CA3AF",
    destructive: "#DC2626",
    success: "#16A34A",
    warning: "#D97706",
    tint: "#F59E0B",
  },
};

export const themeNames: Record<ThemeKey, string> = {
  hope: "Hope (เหลือง-ขาว)",
  night: "Night (เหลือง-ดำ)",
  shine: "Shine (สว่าง)",
};

const colors = {
  light: {
    text: "#1C1C1C",
    tint: "#FBBF24",
    background: "#FFFBF0",
    foreground: "#1C1C1C",
    card: "#FFFFFF",
    cardForeground: "#1C1C1C",
    primary: "#FBBF24",
    primaryForeground: "#000000",
    secondary: "#FEF3C7",
    secondaryForeground: "#1C1C1C",
    muted: "#FEF9E7",
    mutedForeground: "#9CA3AF",
    accent: "#FEF3C7",
    accentForeground: "#1C1C1C",
    destructive: "#EF4444",
    destructiveForeground: "#FFFFFF",
    border: "#FDE68A",
    input: "#FDE68A",
  },
  radius: 12,
};

export default colors;
