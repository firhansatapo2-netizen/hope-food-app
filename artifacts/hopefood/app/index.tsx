import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Image, Platform } from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/contexts/AuthContext";

type RoleConfig = {
  key: string;
  label: string;
  subtitle: string;
  icon: keyof typeof Feather.glyphMap;
  color: string;
  loginPath: string;
  registerPath: string;
};

const roles: RoleConfig[] = [
  { key: "customer", label: "HopeFood", subtitle: "สั่งอาหารอร่อย", icon: "shopping-bag", color: "#FBBF24", loginPath: "/auth/login?role=customer", registerPath: "/auth/register-customer" },
  { key: "rider", label: "HopeDrive", subtitle: "รับงานส่งอาหาร", icon: "navigation", color: "#34D399", loginPath: "/auth/login?role=rider", registerPath: "/auth/register-rider" },
  { key: "restaurant", label: "Hope Merchant", subtitle: "จัดการร้านอาหาร", icon: "home", color: "#F472B6", loginPath: "/auth/login?role=restaurant", registerPath: "/auth/register-restaurant" },
  { key: "admin", label: "Admin", subtitle: "ระบบจัดการ", icon: "shield", color: "#A78BFA", loginPath: "/auth/login?role=admin", registerPath: "" },
];

export default function RoleSelector() {
  const { colors } = useTheme();
  const { isLoggedIn, role } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  React.useEffect(() => {
    if (isLoggedIn && role) {
      if (role === "customer") router.replace("/(customer)/home" as any);
      else if (role === "rider") router.replace("/(rider)/home" as any);
      else if (role === "restaurant") router.replace("/(restaurant)/orders" as any);
      else if (role === "admin") router.replace("/(admin)/dashboard" as any);
    }
  }, [isLoggedIn, role]);

  return (
    <LinearGradient colors={[colors.background, colors.surface]} style={[styles.container, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 0), paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 20) }]}>
      <View style={styles.header}>
        <Text style={[styles.logo, { color: colors.primary }]}>HOPE</Text>
        <Text style={[styles.tagline, { color: colors.textSecondary }]}>เลือกโหมดการใช้งาน</Text>
      </View>

      <View style={styles.grid}>
        {roles.map(role => (
          <View key={role.key} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.iconBg, { backgroundColor: role.color + "22" }]}>
              <Feather name={role.icon} size={28} color={role.color} />
            </View>
            <Text style={[styles.cardTitle, { color: colors.text }]}>{role.label}</Text>
            <Text style={[styles.cardSub, { color: colors.textSecondary }]}>{role.subtitle}</Text>
            <TouchableOpacity
              style={[styles.loginBtn, { backgroundColor: role.color }]}
              onPress={() => router.push(role.loginPath as any)}
            >
              <Text style={[styles.loginBtnText, { color: role.key === "rider" || role.key === "admin" ? "#000" : "#000" }]}>เข้าสู่ระบบ</Text>
            </TouchableOpacity>
            {role.registerPath ? (
              <TouchableOpacity onPress={() => router.push(role.registerPath as any)}>
                <Text style={[styles.registerText, { color: colors.textSecondary }]}>สมัครสมาชิก</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        ))}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 16 },
  header: { alignItems: "center", paddingVertical: 32 },
  logo: { fontSize: 48, fontFamily: "Inter_700Bold", letterSpacing: 8 },
  tagline: { fontSize: 14, fontFamily: "Inter_400Regular", marginTop: 4 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12, justifyContent: "center" },
  card: { width: "47%", borderRadius: 16, borderWidth: 1, padding: 16, alignItems: "center", gap: 8 },
  iconBg: { width: 56, height: 56, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  cardTitle: { fontSize: 15, fontFamily: "Inter_700Bold", textAlign: "center" },
  cardSub: { fontSize: 12, fontFamily: "Inter_400Regular", textAlign: "center" },
  loginBtn: { borderRadius: 10, paddingVertical: 8, paddingHorizontal: 20, marginTop: 4 },
  loginBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  registerText: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
});
