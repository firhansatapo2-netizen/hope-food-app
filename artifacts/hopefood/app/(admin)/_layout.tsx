import { Tabs } from "expo-router";
import { Feather } from "@expo/vector-icons";
import React from "react";
import { useTheme } from "@/contexts/ThemeContext";

export default function AdminLayout() {
  const { colors } = useTheme();
  return (
    <Tabs screenOptions={{
      tabBarActiveTintColor: "#A78BFA",
      tabBarInactiveTintColor: colors.mutedForeground,
      tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border, borderTopWidth: 1 },
      headerStyle: { backgroundColor: colors.background },
      headerTintColor: colors.text,
      headerTitleStyle: { fontFamily: "Inter_600SemiBold" },
    }}>
      <Tabs.Screen name="dashboard" options={{ title: "ภาพรวม", tabBarIcon: ({ color }) => <Feather name="bar-chart-2" size={22} color={color} /> }} />
      <Tabs.Screen name="riders" options={{ title: "ไรเดอร์", tabBarIcon: ({ color }) => <Feather name="navigation" size={22} color={color} /> }} />
      <Tabs.Screen name="restaurants" options={{ title: "ร้านค้า", tabBarIcon: ({ color }) => <Feather name="home" size={22} color={color} /> }} />
      <Tabs.Screen name="claims" options={{ title: "เคลม", tabBarIcon: ({ color }) => <Feather name="alert-triangle" size={22} color={color} /> }} />
    </Tabs>
  );
}
