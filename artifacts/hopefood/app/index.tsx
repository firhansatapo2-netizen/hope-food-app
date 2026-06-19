import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Platform, ScrollView, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/contexts/AuthContext";

type RoleConfig = {
  key: string;
  label: string;
  subtitle: string;
  icon: keyof typeof Feather.glyphMap;
  accent: string;
  bg: string;
  loginPath: string;
  registerPath: string;
};

const roles: RoleConfig[] = [
  {
    key: "customer",
    label: "HopeFood",
    subtitle: "สั่งอาหารอร่อย ส่งถึงบ้าน",
    icon: "shopping-bag",
    accent: "#000000",
    bg: "#FBBF24",
    loginPath: "/auth/login?role=customer",
    registerPath: "/auth/register-customer",
  },
  {
    key: "rider",
    label: "HopeDrive",
    subtitle: "รับงานส่งอาหาร รายได้ดี",
    icon: "navigation",
    accent: "#FFFFFF",
    bg: "#1C1C1C",
    loginPath: "/auth/login?role=rider",
    registerPath: "/auth/register-rider",
  },
  {
    key: "restaurant",
    label: "Hope Merchant",
    subtitle: "จัดการร้านอาหาร GP 10%",
    icon: "home",
    accent: "#000000",
    bg: "#FDE68A",
    loginPath: "/auth/login?role=restaurant",
    registerPath: "/auth/register-restaurant",
  },
  {
    key: "admin",
    label: "Admin Panel",
    subtitle: "ระบบจัดการแพลตฟอร์ม",
    icon: "shield",
    accent: "#FBBF24",
    bg: "#1C1C1C",
    loginPath: "/auth/login?role=admin",
    registerPath: "",
  },
];

export default function RoleSelector() {
  const { colors } = useTheme();
  const { isLoggedIn, role, isLoading } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  React.useEffect(() => {
    if (!isLoading && isLoggedIn && role) {
      if (role === "customer") router.replace("/(customer)/home" as any);
      else if (role === "rider") router.replace("/(rider)/home" as any);
      else if (role === "restaurant") router.replace("/(restaurant)/orders" as any);
      else if (role === "admin") router.replace("/(admin)/dashboard" as any);
    }
  }, [isLoggedIn, role, isLoading]);

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <Text style={[styles.logoSmall, { color: colors.primary }]}>HOPE</Text>
        <ActivityIndicator color={colors.primary} size="large" style={{ marginTop: 24 }} />
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.container,
        {
          paddingTop: insets.top + (Platform.OS === "web" ? 67 : 16),
          paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 32),
        },
      ]}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={[styles.logoBg, { backgroundColor: colors.primary }]}>
          <Text style={styles.logoText}>H</Text>
        </View>
        <Text style={[styles.logo, { color: colors.text }]}>HopeFood</Text>
        <Text style={[styles.tagline, { color: colors.textSecondary }]}>แพลตฟอร์มส่งอาหาร ครบทุก role</Text>
      </View>

      {/* Role Cards */}
      <View style={styles.grid}>
        {roles.map((r) => (
          <View
            key={r.key}
            style={[styles.card, { backgroundColor: r.bg, shadowColor: r.bg }]}
          >
            <View style={[styles.cardIcon, { backgroundColor: r.accent + "22" }]}>
              <Feather name={r.icon} size={30} color={r.accent} />
            </View>
            <Text style={[styles.cardTitle, { color: r.accent }]}>{r.label}</Text>
            <Text style={[styles.cardSub, { color: r.accent + "BB" }]}>{r.subtitle}</Text>

            <TouchableOpacity
              style={[styles.loginBtn, { backgroundColor: r.accent, borderColor: "transparent" }]}
              onPress={() => router.push(r.loginPath as any)}
              activeOpacity={0.85}
            >
              <Text style={[styles.loginBtnText, { color: r.bg }]}>เข้าสู่ระบบ</Text>
            </TouchableOpacity>

            {r.registerPath ? (
              <TouchableOpacity onPress={() => router.push(r.registerPath as any)}>
                <Text style={[styles.registerText, { color: r.accent + "99" }]}>สมัครสมาชิก</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        ))}
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Feather name="shield" size={12} color={colors.mutedForeground} />
        <Text style={[styles.footerText, { color: colors.mutedForeground }]}>
          ขับเคลื่อนโดย Firebase · ปลอดภัย เชื่อถือได้
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: { flex: 1, alignItems: "center", justifyContent: "center" },
  logoSmall: { fontSize: 36, fontFamily: "Inter_700Bold", letterSpacing: 6 },
  container: { paddingHorizontal: 16, gap: 0 },
  header: { alignItems: "center", paddingVertical: 28, gap: 8 },
  logoBg: { width: 64, height: 64, borderRadius: 18, alignItems: "center", justifyContent: "center", marginBottom: 4 },
  logoText: { fontSize: 32, fontFamily: "Inter_700Bold", color: "#000" },
  logo: { fontSize: 28, fontFamily: "Inter_700Bold" },
  tagline: { fontSize: 13, fontFamily: "Inter_400Regular" },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12, justifyContent: "center" },
  card: {
    width: "47%",
    borderRadius: 20,
    padding: 18,
    alignItems: "center",
    gap: 8,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 4,
  },
  cardIcon: { width: 58, height: 58, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  cardTitle: { fontSize: 15, fontFamily: "Inter_700Bold", textAlign: "center" },
  cardSub: { fontSize: 11, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 16 },
  loginBtn: { borderRadius: 12, paddingVertical: 10, paddingHorizontal: 24, marginTop: 6, width: "100%", alignItems: "center" },
  loginBtnText: { fontSize: 14, fontFamily: "Inter_700Bold" },
  registerText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  footer: { flexDirection: "row", gap: 6, alignItems: "center", justifyContent: "center", marginTop: 24 },
  footerText: { fontSize: 11, fontFamily: "Inter_400Regular" },
});
