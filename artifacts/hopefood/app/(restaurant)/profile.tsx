import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Platform, ScrollView, Alert } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useGetMyRestaurant, useUpdateRestaurantBank, getGetMyRestaurantQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useTheme } from "@/contexts/ThemeContext";
import { ThemeKey, themeNames } from "@/constants/colors";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "expo-router";

const ACCENT = "#F472B6";

export default function RestaurantProfile() {
  const { colors, themeKey, setTheme } = useTheme();
  const { logout } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const qc = useQueryClient();

  const { data: profile } = useGetMyRestaurant();
  const updateBank = useUpdateRestaurantBank();

  const handleLogout = async () => { await logout(); router.replace("/" as any); };

  const handleUpdateBank = () => {
    Alert.prompt("ผูกบัญชีธนาคาร", "กรอกเลขบัญชี", async (account) => {
      if (account) {
        await updateBank.mutateAsync({ data: { bankName: "กสิกรไทย", bankAccountNumber: account, accountName: profile?.ownerName || "" } });
        qc.invalidateQueries({ queryKey: getGetMyRestaurantQueryKey() });
      }
    });
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={[styles.container, { paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 20, paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 100) }]}>
      <View style={[styles.profileCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={[styles.avatar, { backgroundColor: ACCENT + "22" }]}>
          <Feather name="home" size={36} color={ACCENT} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.name, { color: colors.text }]}>{profile?.restaurantName || "ร้านอาหาร"}</Text>
          <Text style={[styles.owner, { color: colors.textSecondary }]}>เจ้าของ: {profile?.ownerName}</Text>
          <Text style={[styles.addr, { color: colors.textSecondary }]} numberOfLines={1}>{profile?.address}</Text>
          <View style={styles.statsRow}>
            <Feather name="star" size={12} color="#F59E0B" />
            <Text style={[styles.stat, { color: colors.textSecondary }]}>{(profile?.rating || 0).toFixed(1)} · {profile?.totalOrders || 0} ออเดอร์</Text>
          </View>
        </View>
      </View>

      <View style={[styles.statusCard, { backgroundColor: profile?.status === "approved" ? "#22C55E" + "18" : colors.warning + "18", borderColor: profile?.status === "approved" ? "#22C55E" + "44" : colors.warning + "44" }]}>
        <Feather name={profile?.status === "approved" ? "check-circle" : "clock"} size={16} color={profile?.status === "approved" ? "#22C55E" : colors.warning} />
        <Text style={[styles.statusText, { color: profile?.status === "approved" ? "#22C55E" : colors.warning }]}>
          {profile?.status === "approved" ? "ร้านได้รับอนุมัติแล้ว" : "รอการอนุมัติจากแอดมิน"}
        </Text>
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

      <TouchableOpacity style={[styles.logoutBtn, { borderColor: colors.destructive }]} onPress={handleLogout}>
        <Feather name="log-out" size={16} color={colors.destructive} />
        <Text style={[styles.logoutText, { color: colors.destructive }]}>ออกจากระบบ</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 16, gap: 12 },
  profileCard: { flexDirection: "row", gap: 14, borderRadius: 16, borderWidth: 1, padding: 16 },
  avatar: { width: 64, height: 64, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  name: { fontSize: 17, fontFamily: "Inter_700Bold" },
  owner: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  addr: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  statsRow: { flexDirection: "row", gap: 4, alignItems: "center", marginTop: 4 },
  stat: { fontSize: 12, fontFamily: "Inter_400Regular" },
  statusCard: { flexDirection: "row", gap: 8, alignItems: "center", borderRadius: 12, borderWidth: 1, padding: 12 },
  statusText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  section: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 8 },
  sectionTitle: { fontSize: 12, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 },
  bankInfo: { flexDirection: "row", gap: 8, alignItems: "center" },
  bankText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  bankAddBtn: { flexDirection: "row", gap: 8, alignItems: "center", borderRadius: 10, borderWidth: 1, borderStyle: "dashed", padding: 12 },
  bankAddText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  themeOption: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 12, borderWidth: 1.5, padding: 12 },
  themePreview: { width: 28, height: 28, borderRadius: 8, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  themeDot: { width: 10, height: 10, borderRadius: 5 },
  themeName: { fontSize: 14, fontFamily: "Inter_500Medium" },
  logoutBtn: { flexDirection: "row", gap: 8, alignItems: "center", borderRadius: 12, borderWidth: 1, paddingVertical: 12, paddingHorizontal: 20, alignSelf: "center" },
  logoutText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
});
