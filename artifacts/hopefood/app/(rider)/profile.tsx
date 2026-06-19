import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Platform, ScrollView } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/contexts/ThemeContext";
import { ThemeKey, themeNames } from "@/constants/colors";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "expo-router";

const ACCENT = "#34D399";

export default function RiderProfile() {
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

      <View style={[styles.avatarCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={[styles.avatarCircle, { backgroundColor: ACCENT + "22" }]}>
          <Feather name="navigation" size={36} color={ACCENT} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.name, { color: colors.text }]}>{profile?.name || "ไรเดอร์"}</Text>
          <Text style={[styles.email, { color: colors.textSecondary }]}>{firebaseUser?.email}</Text>
          <View style={styles.statsRow}>
            <View style={[styles.statBadge, { backgroundColor: ACCENT + "18" }]}>
              <Feather name="star" size={12} color={ACCENT} />
              <Text style={[styles.statText, { color: ACCENT }]}>{(profile?.rating || 0).toFixed(1)}</Text>
            </View>
            <View style={[styles.statBadge, { backgroundColor: colors.primary + "18" }]}>
              <Feather name="package" size={12} color={colors.primary} />
              <Text style={[styles.statText, { color: colors.primary }]}>{profile?.totalDeliveries || 0} งาน</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={[styles.statusCard, {
        backgroundColor: profile?.accountStatus === "approved" ? "#22C55E18" : "#F59E0B18",
        borderColor: profile?.accountStatus === "approved" ? "#22C55E44" : "#F59E0B44"
      }]}>
        <Feather name={profile?.accountStatus === "approved" ? "check-circle" : "clock"} size={16}
          color={profile?.accountStatus === "approved" ? "#22C55E" : "#F59E0B"} />
        <Text style={[styles.statusText, { color: profile?.accountStatus === "approved" ? "#22C55E" : "#F59E0B" }]}>
          {profile?.accountStatus === "approved" ? "ได้รับอนุมัติแล้ว" : "รอการอนุมัติ"}
        </Text>
      </View>

      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>ธีมแอป</Text>
        {(["hope", "night", "shine"] as ThemeKey[]).map(key => (
          <TouchableOpacity key={key} style={[styles.themeOption, { borderColor: themeKey === key ? ACCENT : colors.border }]} onPress={() => setTheme(key)}>
            <View style={[styles.themePreview, { backgroundColor: themePreviewBg[key], borderColor: colors.border }]}>
              <View style={[styles.themeDot, { backgroundColor: themePreviewDot[key] }]} />
            </View>
            <Text style={[styles.themeName, { color: colors.text }]}>{themeNames[key]}</Text>
            {themeKey === key && <Feather name="check" size={16} color={ACCENT} style={{ marginLeft: "auto" }} />}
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
  container: { paddingHorizontal: 16, gap: 12 },
  avatarCard: { flexDirection: "row", gap: 14, borderRadius: 16, borderWidth: 1, padding: 16, alignItems: "center" },
  avatarCircle: { width: 64, height: 64, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  name: { fontSize: 17, fontFamily: "Inter_700Bold" },
  email: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  statsRow: { flexDirection: "row", gap: 8, marginTop: 8 },
  statBadge: { flexDirection: "row", gap: 4, alignItems: "center", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  statText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  statusCard: { flexDirection: "row", gap: 8, alignItems: "center", borderRadius: 12, borderWidth: 1, padding: 12 },
  statusText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  section: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 8 },
  sectionTitle: { fontSize: 11, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 },
  themeOption: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 12, borderWidth: 1.5, padding: 12 },
  themePreview: { width: 32, height: 32, borderRadius: 8, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  themeDot: { width: 12, height: 12, borderRadius: 6 },
  themeName: { fontSize: 14, fontFamily: "Inter_500Medium" },
  logoutBtn: { flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center", borderRadius: 12, borderWidth: 1, paddingVertical: 12, paddingHorizontal: 20 },
  logoutText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
});
