import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Platform, ActivityIndicator, RefreshControl, Alert } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAdminGetRestaurants, useAdminApproveRestaurant, getAdminGetRestaurantsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useTheme } from "@/contexts/ThemeContext";

const ACCENT = "#F472B6";

export default function AdminRestaurants() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const qc = useQueryClient();
  const [filter, setFilter] = useState("pending");

  const { data: restaurants, isLoading, refetch, isRefetching } = useAdminGetRestaurants({ status: filter as any }, { query: { refetchInterval: 20000 } });
  const approve = useAdminApproveRestaurant();

  const handleDecision = (id: number, name: string, status: "approved" | "rejected") => {
    Alert.alert(status === "approved" ? "อนุมัติร้านค้า" : "ปฏิเสธร้านค้า", `${status === "approved" ? "อนุมัติ" : "ปฏิเสธ"} "${name}"?`, [
      { text: "ยกเลิก", style: "cancel" },
      {
        text: status === "approved" ? "อนุมัติ" : "ปฏิเสธ",
        style: status === "rejected" ? "destructive" : "default",
        onPress: async () => {
          await approve.mutateAsync({ id, data: { status } });
          qc.invalidateQueries({ queryKey: getAdminGetRestaurantsQueryKey({ status: filter as any }) });
        }
      },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border, paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 12 }]}>
        <Text style={[styles.title, { color: colors.text }]}>ร้านค้า</Text>
      </View>

      <View style={[styles.filterRow, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        {[["pending", "รอนุมัติ"], ["approved", "อนุมัติแล้ว"], ["rejected", "ปฏิเสธ"]].map(([key, label]) => (
          <TouchableOpacity key={key} style={[styles.filterBtn, { borderBottomColor: filter === key ? ACCENT : "transparent" }]} onPress={() => setFilter(key)}>
            <Text style={[styles.filterLabel, { color: filter === key ? ACCENT : colors.textSecondary }]}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {isLoading ? <View style={styles.center}><ActivityIndicator color={ACCENT} /></View> : (
        <ScrollView contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 100) }]} refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={ACCENT} />}>
          {(!restaurants || restaurants.length === 0) ? (
            <View style={styles.empty}><Feather name="home" size={48} color={colors.mutedForeground} /><Text style={[styles.emptyText, { color: colors.textSecondary }]}>ไม่มีข้อมูล</Text></View>
          ) : restaurants.map(rest => (
            <View key={rest.id} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.cardTop}>
                <View style={[styles.avatar, { backgroundColor: ACCENT + "22" }]}>
                  <Feather name="home" size={22} color={ACCENT} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.name, { color: colors.text }]}>{rest.restaurantName}</Text>
                  <Text style={[styles.owner, { color: colors.textSecondary }]}>เจ้าของ: {rest.ownerName}</Text>
                  <Text style={[styles.info, { color: colors.textSecondary }]}>{rest.address}</Text>
                  <Text style={[styles.info, { color: colors.textSecondary }]}>โทร: {rest.phone} · {rest.email}</Text>
                </View>
              </View>

              <Text style={[styles.date, { color: colors.mutedForeground }]}>สมัคร: {new Date(rest.createdAt).toLocaleDateString("th-TH")}</Text>

              {filter === "pending" && (
                <View style={styles.actionRow}>
                  <TouchableOpacity style={[styles.rejectBtn, { borderColor: colors.destructive }]} onPress={() => handleDecision(rest.id, rest.restaurantName, "rejected")}>
                    <Feather name="x" size={14} color={colors.destructive} />
                    <Text style={[styles.rejectText, { color: colors.destructive }]}>ปฏิเสธ</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.approveBtn, { backgroundColor: ACCENT }]} onPress={() => handleDecision(rest.id, rest.restaurantName, "approved")}>
                    <Feather name="check" size={14} color="#000" />
                    <Text style={styles.approveBtnText}>อนุมัติ</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1 },
  title: { fontSize: 22, fontFamily: "Inter_700Bold" },
  filterRow: { flexDirection: "row", borderBottomWidth: 1 },
  filterBtn: { flex: 1, alignItems: "center", paddingVertical: 12, borderBottomWidth: 2 },
  filterLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  list: { padding: 16, gap: 12 },
  empty: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 16, fontFamily: "Inter_400Regular" },
  card: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 10 },
  cardTop: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  avatar: { width: 48, height: 48, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  name: { fontSize: 16, fontFamily: "Inter_700Bold" },
  owner: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  info: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  date: { fontSize: 12, fontFamily: "Inter_400Regular" },
  actionRow: { flexDirection: "row", gap: 8 },
  rejectBtn: { flex: 1, flexDirection: "row", gap: 6, alignItems: "center", justifyContent: "center", borderRadius: 12, borderWidth: 1, paddingVertical: 10 },
  rejectText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  approveBtn: { flex: 1, flexDirection: "row", gap: 6, alignItems: "center", justifyContent: "center", borderRadius: 12, paddingVertical: 10 },
  approveBtnText: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#000" },
});
