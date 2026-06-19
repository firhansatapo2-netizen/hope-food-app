import React, { useState, useEffect, useCallback } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Platform, ActivityIndicator, RefreshControl } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "expo-router";

const ACCENT = "#A78BFA";

interface Stats {
  totalCustomers: number;
  totalRiders: number;
  approvedRiders: number;
  pendingRiders: number;
  totalRestaurants: number;
  approvedRestaurants: number;
  pendingRestaurants: number;
}

export default function AdminDashboard() {
  const { colors } = useTheme();
  const { logout } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchStats = useCallback(async (showRefresh = false) => {
    if (showRefresh) setIsRefreshing(true);
    else setIsLoading(true);
    try {
      const usersCol = collection(db, "users");
      // Query each role separately (no composite index needed)
      const [customerSnap, riderSnap, restaurantSnap] = await Promise.all([
        getDocs(query(usersCol, where("role", "==", "customer"))),
        getDocs(query(usersCol, where("role", "==", "rider"))),
        getDocs(query(usersCol, where("role", "==", "restaurant"))),
      ]);
      const riderDocs = riderSnap.docs.map(d => d.data());
      const restDocs = restaurantSnap.docs.map(d => d.data());
      setStats({
        totalCustomers: customerSnap.size,
        totalRiders: riderSnap.size,
        approvedRiders: riderDocs.filter(r => r.accountStatus === "approved").length,
        pendingRiders: riderDocs.filter(r => r.accountStatus === "pending").length,
        totalRestaurants: restaurantSnap.size,
        approvedRestaurants: restDocs.filter(r => r.accountStatus === "approved").length,
        pendingRestaurants: restDocs.filter(r => r.accountStatus === "pending").length,
      });
    } catch (e) {
      console.warn("fetch stats error", e);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchStats(); }, [fetchStats]);

  const handleLogout = async () => { await logout(); router.replace("/" as any); };

  const statCards = stats ? [
    { label: "ลูกค้า", value: stats.totalCustomers, icon: "users" as const, color: "#FBBF24" },
    { label: "ร้านค้า (อนุมัติ)", value: stats.approvedRestaurants, icon: "home" as const, color: "#F472B6" },
    { label: "ไรเดอร์ (อนุมัติ)", value: stats.approvedRiders, icon: "navigation" as const, color: "#34D399" },
    { label: "รอนุมัติร้านค้า", value: stats.pendingRestaurants, icon: "clock" as const, color: "#F59E0B" },
    { label: "รอนุมัติไรเดอร์", value: stats.pendingRiders, icon: "clock" as const, color: "#F59E0B" },
    { label: "ผู้ใช้ทั้งหมด", value: stats.totalCustomers + stats.totalRiders + stats.totalRestaurants, icon: "users" as const, color: ACCENT },
  ] : [];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border, paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 12 }]}>
        <Text style={[styles.title, { color: ACCENT }]}>Admin Panel</Text>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
          <Feather name="log-out" size={18} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {isLoading ? <View style={styles.center}><ActivityIndicator color={ACCENT} size="large" /></View> : (
        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 100) }]}
          refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={() => fetchStats(true)} tintColor={ACCENT} />}
        >
          <View style={[styles.welcomeCard, { backgroundColor: ACCENT + "18", borderColor: ACCENT + "44" }]}>
            <View style={[styles.welcomeIcon, { backgroundColor: ACCENT + "30" }]}>
              <Feather name="shield" size={28} color={ACCENT} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.welcomeTitle, { color: ACCENT }]}>ยินดีต้อนรับ Admin</Text>
              <Text style={[styles.welcomeSub, { color: ACCENT + "99" }]}>ระบบจัดการ HopeFood Platform</Text>
            </View>
          </View>

          {stats && (stats.pendingRestaurants > 0 || stats.pendingRiders > 0) && (
            <View style={[styles.alertCard, { backgroundColor: "#F59E0B18", borderColor: "#F59E0B44" }]}>
              <Feather name="bell" size={16} color="#F59E0B" />
              <View style={{ flex: 1 }}>
                <Text style={[styles.alertTitle, { color: "#F59E0B" }]}>มีการสมัครรอการอนุมัติ</Text>
                <Text style={[styles.alertBody, { color: "#F59E0B99" }]}>
                  {stats.pendingRestaurants > 0 && `ร้านค้า ${stats.pendingRestaurants} ราย`}
                  {stats.pendingRestaurants > 0 && stats.pendingRiders > 0 && " · "}
                  {stats.pendingRiders > 0 && `ไรเดอร์ ${stats.pendingRiders} ราย`}
                </Text>
              </View>
            </View>
          )}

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
  welcomeCard: { flexDirection: "row", gap: 14, alignItems: "center", borderRadius: 16, borderWidth: 1, padding: 16 },
  welcomeIcon: { width: 52, height: 52, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  welcomeTitle: { fontSize: 17, fontFamily: "Inter_700Bold" },
  welcomeSub: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  alertCard: { flexDirection: "row", gap: 12, alignItems: "flex-start", borderRadius: 14, borderWidth: 1, padding: 14 },
  alertTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  alertBody: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  statGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  statCard: { width: "47%", borderRadius: 16, borderWidth: 1, padding: 16, gap: 8, alignItems: "flex-start" },
  statIcon: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  statValue: { fontSize: 28, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 12, fontFamily: "Inter_400Regular" },
});
