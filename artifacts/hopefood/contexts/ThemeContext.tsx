import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ThemeKey, ThemeColors, themes } from "@/constants/colors";

interface ThemeContextType {
  themeKey: ThemeKey;
  colors: ThemeColors;
  setTheme: (key: ThemeKey) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  themeKey: "hope",
  colors: themes.hope,
  setTheme: () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeKey, setThemeKey] = useState<ThemeKey>("hope");

  useEffect(() => {
    AsyncStorage.getItem("@theme").then(v => {
      if (v === "hope" || v === "night" || v === "shine") setThemeKey(v);
    });
  }, []);

  const setTheme = async (key: ThemeKey) => {
    setThemeKey(key);
    await AsyncStorage.setItem("@theme", key);
  };

  return (
    <ThemeContext.Provider value={{ themeKey, colors: themes[themeKey], setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
