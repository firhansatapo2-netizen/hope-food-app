import React from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Platform, ActivityIndicator, RefreshControl } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAdminGetStats } from "@workspace/api-client-react";
import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "expo-router";

const ACCENT = "#A78BFA";

export default function AdminDashboard() {
  const { colors } = useTheme();
  const { logout } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const { data: stats, isLoading, refetch, isRefetching } = useAdminGetStats({ query: { refetchInterval: 30000 } });

  const handleLogout = async () => { await logout(); router.replace("/" as any); };

  const statCards = stats ? [
    { label: "ออเดอร์ทั้งหมด", value: stats.totalOrders, icon: "list" as const, color: "#60A5FA" },
    { label: "ร้านค้า (อนุมัติ)", value: stats.totalRestaurants, icon: "home" as const, color: "#F472B6" },
    { label: "ไรเดอร์ (อนุมัติ)", value: stats.totalRiders, icon: "navigation" as const, color: "#34D399" },
    { label: "ลูกค้า", value: stats.totalCustomers, icon: "users" as const, color: "#FBBF24" },
    { label: "รอนุมัติร้านค้า", value: stats.pendingRestaurants, icon: "clock" as const, color: "#F59E0B" },
    { label: "รอนุมัติไรเดอร์", value: stats.pendingRiders, icon: "clock" as const, color: "#F59E0B" },
  ] : [];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border, paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 12 }]}>
        <Text style={[styles.title, { color: ACCENT }]}>Admin Panel</Text>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
          <Feather name="log-out" size={18} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {isLoading ? <View style={styles.center}><ActivityIndicator color={ACCENT} /></View> : (
        <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 100) }]} refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={ACCENT} />}>
          <View style={[styles.revenueCard, { backgroundColor: ACCENT + "18", borderColor: ACCENT + "44" }]}>
            <Text style={[styles.revenueLabel, { color: ACCENT }]}>รายได้ทั้งหมด (Platform 10%)</Text>
            <Text style={[styles.revenueValue, { color: ACCENT }]}>฿{(stats?.totalRevenue || 0).toFixed(0)}</Text>
            <Text style={[styles.revenueSub, { color: ACCENT + "99" }]}>วันนี้: ฿{(stats?.todayRevenue || 0).toFixed(0)}</Text>
          </View>

          <View style={styles.statGrid}>
            {statCards.map(card => (
              <View key={card.label} style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={[styles.statIcon, { backgroundColor: card.color + "22" }]}>
                  <Feather name={card.icon} size={20} color={card.color} />
                </View>
                <Text style={[styles.statValue, { color: colors.text }]}>{card.value}</Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{card.label}</Text>
              </View>
            ))}
          </View>

          {stats && (stats.pendingRestaurants > 0 || stats.pendingRiders > 0) && (
            <View style={[styles.alertCard, { backgroundColor: "#F59E0B" + "18", borderColor: "#F59E0B" + "44" }]}>
              <Feather name="bell" size={16} color="#F59E0B" />
              <View style={{ flex: 1 }}>
                <Text style={[styles.alertTitle, { color: "#F59E0B" }]}>มีการสมัครรอการอนุมัติ</Text>
                <Text style={[styles.alertBody, { color: "#F59E0B" + "99" }]}>
                  ร้านค้า {stats.pendingRestaurants} ราย · ไรเดอร์ {stats.pendingRiders} ราย
                </Text>
              </View>
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1 },
  title: { fontSize: 22, fontFamily: "Inter_700Bold" },
  logoutBtn: { padding: 8 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  content: { padding: 16, gap: 12 },
  revenueCard: { borderRadius: 20, borderWidth: 1, padding: 20, alignItems: "center", gap: 4 },
  revenueLabel: { fontSize: 13, fontFamily: "Inter_500Medium" },
  revenueValue: { fontSize: 40, fontFamily: "Inter_700Bold" },
  revenueSub: { fontSize: 13, fontFamily: "Inter_400Regular" },
  statGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  statCard: { width: "47%", borderRadius: 16, borderWidth: 1, padding: 16, gap: 8, alignItems: "flex-start" },
  statIcon: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  statValue: { fontSize: 28, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 12, fontFamily: "Inter_400Regular" },
  alertCard: { flexDirection: "row", gap: 12, alignItems: "flex-start", borderRadius: 14, borderWidth: 1, padding: 14 },
  alertTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  alertBody: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
});
