import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Platform, ActivityIndicator, RefreshControl, Alert } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAdminGetRiders, useAdminApproveRider, getAdminGetRidersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useTheme } from "@/contexts/ThemeContext";

const ACCENT = "#34D399";

export default function AdminRiders() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const qc = useQueryClient();
  const [filter, setFilter] = useState("pending");

  const { data: riders, isLoading, refetch, isRefetching } = useAdminGetRiders({ status: filter as any }, { query: { refetchInterval: 20000 } });
  const approve = useAdminApproveRider();

  const handleApprove = (id: number, name: string) => {
    Alert.alert("อนุมัติไรเดอร์", `อนุมัติ "${name}" เข้าระบบ?`, [
      { text: "ปฏิเสธ", style: "destructive", onPress: async () => { await approve.mutateAsync({ id, data: { status: "rejected" } }); qc.invalidateQueries({ queryKey: getAdminGetRidersQueryKey({ status: filter as any }) }); } },
      { text: "อนุมัติ", onPress: async () => { await approve.mutateAsync({ id, data: { status: "approved" } }); qc.invalidateQueries({ queryKey: getAdminGetRidersQueryKey({ status: filter as any }) }); } },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border, paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 12 }]}>
        <Text style={[styles.title, { color: colors.text }]}>ไรเดอร์</Text>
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
          {(!riders || riders.length === 0) ? (
            <View style={styles.empty}><Feather name="users" size={48} color={colors.mutedForeground} /><Text style={[styles.emptyText, { color: colors.textSecondary }]}>ไม่มีข้อมูล</Text></View>
          ) : riders.map(rider => (
            <View key={rider.id} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.cardTop}>
                <View style={[styles.avatar, { backgroundColor: ACCENT + "22" }]}>
                  <Feather name="user" size={22} color={ACCENT} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.name, { color: colors.text }]}>{rider.name}</Text>
                  <Text style={[styles.email, { color: colors.textSecondary }]}>{rider.email}</Text>
                  <Text style={[styles.info, { color: colors.textSecondary }]}>ทะเบียน: {rider.licensePlate} · โทร: {rider.phone}</Text>
                </View>
              </View>

              <View style={styles.docsRow}>
                {[["บัตรประชาชน", rider.idCardUrl], ["รูปโปรไฟล์", rider.profilePhotoUrl], ["สแกนใบหน้า", rider.facePhotoUrl]].map(([label, url]) => (
                  <View key={label as string} style={[styles.docBadge, { backgroundColor: url ? "#22C55E" + "22" : colors.muted, borderColor: url ? "#22C55E" + "44" : colors.border }]}>
                    <Feather name={url ? "check" : "x"} size={10} color={url ? "#22C55E" : colors.mutedForeground} />
                    <Text style={[styles.docLabel, { color: url ? "#22C55E" : colors.mutedForeground }]}>{label}</Text>
                  </View>
                ))}
              </View>

              <Text style={[styles.date, { color: colors.mutedForeground }]}>สมัคร: {new Date(rider.createdAt).toLocaleDateString("th-TH")}</Text>

              {filter === "pending" && (
                <View style={styles.actionRow}>
                  <TouchableOpacity style={[styles.rejectBtn, { borderColor: colors.destructive }]} onPress={() => handleApprove(rider.id, rider.name)}>
                    <Feather name="x" size={14} color={colors.destructive} />
                    <Text style={[styles.rejectText, { color: colors.destructive }]}>ปฏิเสธ</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.approveBtn, { backgroundColor: ACCENT }]} onPress={() => handleApprove(rider.id, rider.name)}>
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
  email: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  info: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  docsRow: { flexDirection: "row", gap: 6, flexWrap: "wrap" },
  docBadge: { flexDirection: "row", gap: 4, alignItems: "center", borderRadius: 8, borderWidth: 1, paddingHorizontal: 8, paddingVertical: 4 },
  docLabel: { fontSize: 11, fontFamily: "Inter_500Medium" },
  date: { fontSize: 12, fontFamily: "Inter_400Regular" },
  actionRow: { flexDirection: "row", gap: 8 },
  rejectBtn: { flex: 1, flexDirection: "row", gap: 6, alignItems: "center", justifyContent: "center", borderRadius: 12, borderWidth: 1, paddingVertical: 10 },
  rejectText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  approveBtn: { flex: 1, flexDirection: "row", gap: 6, alignItems: "center", justifyContent: "center", borderRadius: 12, paddingVertical: 10 },
  approveBtnText: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#000" },
});
