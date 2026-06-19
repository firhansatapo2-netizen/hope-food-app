import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Platform, ScrollView } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "expo-router";
import { ThemeKey, themeNames } from "@/constants/colors";

export default function CustomerProfile() {
  const { colors, themeKey, setTheme } = useTheme();
  const { logout, profile, firebaseUser } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const handleLogout = async () => { await logout(); router.replace("/" as any); };

  const themePreviewBg: Record<ThemeKey, string> = { hope: "#FFFBF0", night: "#0D0D0D", shine: "#FFFFFF" };
  const themePreviewDot: Record<ThemeKey, string> = { hope: "#FBBF24", night: "#FBBF24", shine: "#F59E0B" };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[styles.container, { paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 20, paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 100) }]}>

      <View style={[styles.avatarCard, { backgroundColor: colors.primary }]}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>{(profile?.name || "?")[0].toUpperCase()}</Text>
        </View>
        <Text style={styles.avatarName}>{profile?.name || "ลูกค้า"}</Text>
        <Text style={styles.avatarEmail}>{firebaseUser?.email || ""}</Text>
        {profile?.phone && <Text style={styles.avatarPhone}>{profile.phone}</Text>}
      </View>

      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>ธีมแอป</Text>
        {(["hope", "night", "shine"] as ThemeKey[]).map(key => (
          <TouchableOpacity key={key} style={[styles.themeOption, { borderColor: themeKey === key ? colors.primary : colors.border }]} onPress={() => setTheme(key)}>
            <View style={[styles.themePreview, { backgroundColor: themePreviewBg[key], borderColor: colors.border }]}>
              <View style={[styles.themeDot, { backgroundColor: themePreviewDot[key] }]} />
            </View>
            <Text style={[styles.themeName, { color: colors.text }]}>{themeNames[key]}</Text>
            {themeKey === key && <Feather name="check" size={16} color={colors.primary} style={{ marginLeft: "auto" }} />}
          </TouchableOpacity>
        ))}
      </View>

      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>ข้อมูล</Text>
        {[["ประวัติการสั่งซื้อ", "list"], ["ที่อยู่จัดส่ง", "map-pin"], ["ติดต่อเรา", "message-circle"]].map(([label, icon]) => (
          <TouchableOpacity key={label} style={styles.menuItem}>
            <View style={[styles.menuIcon, { backgroundColor: colors.primary + "18" }]}>
              <Feather name={icon as keyof typeof Feather.glyphMap} size={16} color={colors.primary} />
            </View>
            <Text style={[styles.menuLabel, { color: colors.text }]}>{label}</Text>
            <Feather name="chevron-right" size={16} color={colors.mutedForeground} style={{ marginLeft: "auto" }} />
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={[styles.logoutBtn, { backgroundColor: colors.destructive + "12", borderColor: colors.destructive + "40" }]} onPress={handleLogout}>
        <Feather name="log-out" size={16} color={colors.destructive} />
        <Text style={[styles.logoutText, { color: colors.destructive }]}>ออกจากระบบ</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center", paddingHorizontal: 16, gap: 12 },
  avatarCard: { width: "100%", borderRadius: 20, padding: 24, alignItems: "center", gap: 6 },
  avatarCircle: { width: 72, height: 72, borderRadius: 20, backgroundColor: "rgba(0,0,0,0.2)", alignItems: "center", justifyContent: "center", marginBottom: 4 },
  avatarText: { fontSize: 32, fontFamily: "Inter_700Bold", color: "#000" },
  avatarName: { fontSize: 20, fontFamily: "Inter_700Bold", color: "#000" },
  avatarEmail: { fontSize: 13, fontFamily: "Inter_400Regular", color: "#00000099" },
  avatarPhone: { fontSize: 13, fontFamily: "Inter_400Regular", color: "#00000088" },
  section: { width: "100%", borderRadius: 16, borderWidth: 1, padding: 16, gap: 4 },
  sectionTitle: { fontSize: 11, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 },
  themeOption: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 12, borderWidth: 1.5, padding: 12 },
  themePreview: { width: 32, height: 32, borderRadius: 8, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  themeDot: { width: 12, height: 12, borderRadius: 6 },
  themeName: { fontSize: 14, fontFamily: "Inter_500Medium" },
  menuItem: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10, paddingHorizontal: 4 },
  menuIcon: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  menuLabel: { fontSize: 14, fontFamily: "Inter_400Regular" },
  logoutBtn: { flexDirection: "row", gap: 8, alignItems: "center", borderRadius: 12, borderWidth: 1, paddingVertical: 12, paddingHorizontal: 20 },
  logoutText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
});
