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
  const { logout, userId, role } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const handleLogout = async () => { await logout(); router.replace("/" as any); };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={[styles.container, { paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 20, paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 100) }]}>
      <View style={[styles.avatar, { backgroundColor: colors.primary + "22" }]}>
        <Feather name="user" size={40} color={colors.primary} />
      </View>
      <Text style={[styles.name, { color: colors.text }]}>ลูกค้า #{userId}</Text>
      <Text style={[styles.role, { color: colors.textSecondary }]}>HopeFood</Text>

      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>ธีมแอป</Text>
        {(["hope", "night", "shine"] as ThemeKey[]).map(key => (
          <TouchableOpacity key={key} style={[styles.themeOption, { borderColor: themeKey === key ? colors.primary : colors.border }]} onPress={() => setTheme(key)}>
            <View style={[styles.themePreview, { backgroundColor: key === "hope" ? "#0D0D0D" : key === "night" ? "#070B14" : "#FAFAFA", borderColor: colors.border }]}>
              <View style={[styles.themeDot, { backgroundColor: key === "hope" ? "#FBBF24" : key === "night" ? "#818CF8" : "#D97706" }]} />
            </View>
            <Text style={[styles.themeName, { color: colors.text }]}>{themeNames[key]}</Text>
            {themeKey === key && <Feather name="check" size={16} color={colors.primary} style={{ marginLeft: "auto" }} />}
          </TouchableOpacity>
        ))}
      </View>

      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>ช่วยเหลือ</Text>
        {[["เงื่อนไขการใช้งาน", "file-text"], ["ติดต่อเรา", "message-circle"], ["รายงานปัญหา", "alert-triangle"]].map(([label, icon]) => (
          <TouchableOpacity key={label} style={styles.menuItem}>
            <Feather name={icon as keyof typeof Feather.glyphMap} size={18} color={colors.textSecondary} />
            <Text style={[styles.menuLabel, { color: colors.text }]}>{label}</Text>
            <Feather name="chevron-right" size={16} color={colors.mutedForeground} style={{ marginLeft: "auto" }} />
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={[styles.logoutBtn, { borderColor: colors.destructive }]} onPress={handleLogout}>
        <Feather name="log-out" size={16} color={colors.destructive} />
        <Text style={[styles.logoutText, { color: colors.destructive }]}>ออกจากระบบ</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center", paddingHorizontal: 20, gap: 16 },
  avatar: { width: 88, height: 88, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  name: { fontSize: 20, fontFamily: "Inter_700Bold" },
  role: { fontSize: 14, fontFamily: "Inter_400Regular" },
  section: { width: "100%", borderRadius: 16, borderWidth: 1, padding: 16, gap: 4 },
  sectionTitle: { fontSize: 12, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 },
  themeOption: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 12, borderWidth: 1.5, padding: 12 },
  themePreview: { width: 32, height: 32, borderRadius: 8, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  themeDot: { width: 12, height: 12, borderRadius: 6 },
  themeName: { fontSize: 14, fontFamily: "Inter_500Medium" },
  menuItem: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12, paddingHorizontal: 4 },
  menuLabel: { fontSize: 14, fontFamily: "Inter_400Regular" },
  logoutBtn: { flexDirection: "row", gap: 8, alignItems: "center", borderRadius: 12, borderWidth: 1, paddingVertical: 12, paddingHorizontal: 20 },
  logoutText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
});
