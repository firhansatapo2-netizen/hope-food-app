import { Tabs } from "expo-router";
import { Feather } from "@expo/vector-icons";
import React from "react";
import { useTheme } from "@/contexts/ThemeContext";

export default function RestaurantLayout() {
  const { colors } = useTheme();
  return (
    <Tabs screenOptions={{
      tabBarActiveTintColor: "#F472B6",
      tabBarInactiveTintColor: colors.mutedForeground,
      tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border, borderTopWidth: 1 },
      headerStyle: { backgroundColor: colors.background },
      headerTintColor: colors.text,
      headerTitleStyle: { fontFamily: "Inter_600SemiBold" },
    }}>
      <Tabs.Screen name="orders" options={{ title: "คำสั่งซื้อ", tabBarIcon: ({ color }) => <Feather name="list" size={22} color={color} /> }} />
      <Tabs.Screen name="menu" options={{ title: "เมนู", tabBarIcon: ({ color }) => <Feather name="book-open" size={22} color={color} /> }} />
      <Tabs.Screen name="earnings" options={{ title: "รายได้", tabBarIcon: ({ color }) => <Feather name="dollar-sign" size={22} color={color} /> }} />
      <Tabs.Screen name="profile" options={{ title: "ร้านค้า", tabBarIcon: ({ color }) => <Feather name="settings" size={22} color={color} /> }} />
    </Tabs>
  );
}
