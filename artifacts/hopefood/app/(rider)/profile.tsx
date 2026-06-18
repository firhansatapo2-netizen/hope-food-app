import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Platform, ScrollView, Alert } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useGetMyRiderProfile, useGetRiderReviews, useUpdateRiderBank, getGetMyRiderProfileQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/contexts/AuthContext";
import { ThemeKey, themeNames } from "@/constants/colors";
import { useRouter } from "expo-router";

const ACCENT = "#34D399";

export default function RiderProfile() {
  const { colors, themeKey, setTheme } = useTheme();
  const { logout } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const qc = useQueryClient();

  const { data: profile } = useGetMyRiderProfile();
  const { data: reviews } = useGetRiderReviews();
  const updateBank = useUpdateRiderBank();

  const handleLogout = async () => { await logout(); router.replace("/" as any); };

  const handleUpdateBank = () => {
    Alert.prompt("บัญชีธนาคาร", "กรอกเลขบัญชี", async (account) => {
      if (account) {
        await updateBank.mutateAsync({ data: { bankName: "กสิกรไทย", bankAccountNumber: account, accountName: profile?.name || "" } });
        qc.invalidateQueries({ queryKey: getGetMyRiderProfileQueryKey() });
      }
    });
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={[styles.container, { paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 20, paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 100) }]}>
      <View style={[styles.profileCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={[styles.avatar, { backgroundColor: ACCENT + "22" }]}>
          <Feather name="user" size={36} color={ACCENT} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.name, { color: colors.text }]}>{profile?.name || "ไรเดอร์"}</Text>
          <Text style={[styles.plate, { color: ACCENT }]}>{profile?.licensePlate || "-"}</Text>
          <View style={styles.statsRow}>
            <Feather name="star" size={12} color="#F59E0B" />
            <Text style={[styles.stat, { color: colors.textSecondary }]}>{(profile?.rating || 0).toFixed(1)}</Text>
            <Feather name="package" size={12} color={colors.textSecondary} />
            <Text style={[styles.stat, { color: colors.textSecondary }]}>{profile?.totalDeliveries || 0} ส่ง</Text>
          </View>
        </View>
        <View style={[styles.statusDot, { backgroundColor: profile?.isOnline ? "#22C55E" : "#EF4444" }]} />
      </View>

      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>บัญชีธนาคาร</Text>
        {profile?.bankName ? (
          <View style={styles.bankInfo}>
            <Feather name="credit-card" size={16} color={ACCENT} />
            <Text style={[styles.bankText, { color: colors.text }]}>{profile.bankName} - {profile.bankAccountNumber}</Text>
          </View>
        ) : (
          <TouchableOpacity style={[styles.bankAddBtn, { borderColor: ACCENT }]} onPress={handleUpdateBank}>
            <Feather name="plus" size={16} color={ACCENT} />
            <Text style={[styles.bankAddText, { color: ACCENT }]}>ผูกบัญชีธนาคาร</Text>
          </TouchableOpacity>
        )}
      </View>

      {reviews && reviews.length > 0 && (
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>รีวิวจากลูกค้า</Text>
          {reviews.slice(0, 5).map(r => (
            <View key={r.id} style={[styles.reviewCard, { backgroundColor: colors.surface }]}>
              <View style={styles.reviewHeader}>
                <Text style={[styles.reviewName, { color: colors.text }]}>{r.customerName || "ลูกค้า"}</Text>
                <View style={styles.starsRow}>
                  {Array(r.rating).fill(0).map((_, i) => <Feather key={i} name="star" size={12} color="#F59E0B" />)}
                </View>
              </View>
              {r.comment && <Text style={[styles.reviewComment, { color: colors.textSecondary }]}>{r.comment}</Text>}
            </View>
          ))}
        </View>
      )}

      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>ธีมแอป</Text>
        {(["hope", "night", "shine"] as ThemeKey[]).map(key => (
          <TouchableOpacity key={key} style={[styles.themeOption, { borderColor: themeKey === key ? ACCENT : colors.border }]} onPress={() => setTheme(key)}>
            <View style={[styles.themePreview, { backgroundColor: key === "hope" ? "#0D0D0D" : key === "night" ? "#070B14" : "#FAFAFA", borderColor: colors.border }]}>
              <View style={[styles.themeDot, { backgroundColor: key === "hope" ? "#FBBF24" : key === "night" ? "#818CF8" : "#D97706" }]} />
            </View>
            <Text style={[styles.themeName, { color: colors.text }]}>{themeNames[key]}</Text>
            {themeKey === key && <Feather name="check" size={16} color={ACCENT} style={{ marginLeft: "auto" }} />}
          </TouchableOpacity>
        ))}
      </View>

      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        {[["ระบบช่วยเหลือ", "help-circle"], ["แจ้งปัญหา", "alert-triangle"], ["ติดต่อ support", "message-circle"]].map(([label, icon]) => (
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
  container: { paddingHorizontal: 16, gap: 12 },
  profileCard: { flexDirection: "row", alignItems: "center", gap: 14, borderRadius: 16, borderWidth: 1, padding: 16 },
  avatar: { width: 64, height: 64, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  name: { fontSize: 18, fontFamily: "Inter_700Bold" },
  plate: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginTop: 2 },
  statsRow: { flexDirection: "row", gap: 6, alignItems: "center", marginTop: 4 },
  stat: { fontSize: 12, fontFamily: "Inter_400Regular" },
  statusDot: { width: 12, height: 12, borderRadius: 6 },
  section: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 8 },
  sectionTitle: { fontSize: 12, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 },
  bankInfo: { flexDirection: "row", gap: 8, alignItems: "center" },
  bankText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  bankAddBtn: { flexDirection: "row", gap: 8, alignItems: "center", borderRadius: 10, borderWidth: 1, borderStyle: "dashed", padding: 12 },
  bankAddText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  reviewCard: { borderRadius: 10, padding: 12, gap: 4 },
  reviewHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  reviewName: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  starsRow: { flexDirection: "row", gap: 2 },
  reviewComment: { fontSize: 13, fontFamily: "Inter_400Regular" },
  themeOption: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 12, borderWidth: 1.5, padding: 12 },
  themePreview: { width: 28, height: 28, borderRadius: 8, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  themeDot: { width: 10, height: 10, borderRadius: 5 },
  themeName: { fontSize: 14, fontFamily: "Inter_500Medium" },
  menuItem: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10 },
  menuLabel: { fontSize: 14, fontFamily: "Inter_400Regular" },
  logoutBtn: { flexDirection: "row", gap: 8, alignItems: "center", borderRadius: 12, borderWidth: 1, paddingVertical: 12, paddingHorizontal: 20, alignSelf: "center" },
  logoutText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
});
