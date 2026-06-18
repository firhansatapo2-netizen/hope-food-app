import React from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Platform, ActivityIndicator, Alert } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAdminGetClaims, useAdminResolveClaim, getAdminGetClaimsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useTheme } from "@/contexts/ThemeContext";

const ACCENT = "#A78BFA";

const typeLabels: Record<string, string> = {
  food_quality: "คุณภาพอาหาร", wrong_item: "ผิดรายการ", missing_item: "ขาดรายการ",
  distance: "ระยะทาง", wrong_pin: "ปักหมุดผิด", other: "อื่นๆ",
};

export default function AdminClaims() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const qc = useQueryClient();

  const { data: claims, isLoading } = useAdminGetClaims({ query: { refetchInterval: 30000 } });
  const resolve = useAdminResolveClaim();

  const handleResolve = (id: number) => {
    Alert.alert("ดำเนินการ", "เลือกผลการพิจารณา", [
      { text: "ยกเลิก", style: "cancel" },
      { text: "ปฏิเสธเคลม", style: "destructive", onPress: async () => { await resolve.mutateAsync({ id, data: { status: "rejected", resolution: "ไม่มีหลักฐานเพียงพอ" } }); qc.invalidateQueries({ queryKey: getAdminGetClaimsQueryKey() }); } },
      { text: "อนุมัติเคลม", onPress: async () => { await resolve.mutateAsync({ id, data: { status: "resolved", resolution: "อนุมัติการชดเชย" } }); qc.invalidateQueries({ queryKey: getAdminGetClaimsQueryKey() }); } },
    ]);
  };

  const statusColors: Record<string, string> = { pending: "#F59E0B", investigating: "#60A5FA", resolved: "#22C55E", rejected: "#EF4444" };
  const statusLabels: Record<string, string> = { pending: "รอดำเนินการ", investigating: "กำลังตรวจสอบ", resolved: "แก้ไขแล้ว", rejected: "ปฏิเสธ" };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border, paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 12 }]}>
        <Text style={[styles.title, { color: colors.text }]}>การเคลม</Text>
      </View>
      {isLoading ? <View style={styles.center}><ActivityIndicator color={ACCENT} /></View> : (
        <ScrollView contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 100) }]}>
          {(!claims || claims.length === 0) ? (
            <View style={styles.empty}><Feather name="inbox" size={48} color={colors.mutedForeground} /><Text style={[styles.emptyText, { color: colors.textSecondary }]}>ไม่มีการเคลม</Text></View>
          ) : claims.map(claim => (
            <View key={claim.id} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.cardTop}>
                <View style={[styles.typeBadge, { backgroundColor: ACCENT + "22" }]}>
                  <Text style={[styles.typeText, { color: ACCENT }]}>{typeLabels[claim.type] || claim.type}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: (statusColors[claim.status] || "#888") + "22" }]}>
                  <Text style={[styles.statusText, { color: statusColors[claim.status] || "#888" }]}>{statusLabels[claim.status] || claim.status}</Text>
                </View>
              </View>
              <Text style={[styles.description, { color: colors.text }]}>{claim.description}</Text>
              <Text style={[styles.meta, { color: colors.textSecondary }]}>
                {claim.claimantRole === "rider" ? "ไรเดอร์" : claim.claimantRole === "restaurant" ? "ร้านค้า" : "ลูกค้า"} · {new Date(claim.createdAt).toLocaleDateString("th-TH")}
              </Text>
              {claim.resolution && <Text style={[styles.resolution, { color: colors.textSecondary }]}>ผล: {claim.resolution}</Text>}
              {claim.status === "pending" && (
                <TouchableOpacity style={[styles.resolveBtn, { backgroundColor: ACCENT }]} onPress={() => handleResolve(claim.id)}>
                  <Text style={styles.resolveBtnText}>ดำเนินการ</Text>
                </TouchableOpacity>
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
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  list: { padding: 16, gap: 12 },
  empty: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 16, fontFamily: "Inter_400Regular" },
  card: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 8 },
  cardTop: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  typeBadge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  typeText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  statusBadge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  statusText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  description: { fontSize: 14, fontFamily: "Inter_400Regular" },
  meta: { fontSize: 12, fontFamily: "Inter_400Regular" },
  resolution: { fontSize: 13, fontFamily: "Inter_500Medium" },
  resolveBtn: { borderRadius: 12, paddingVertical: 10, alignItems: "center" },
  resolveBtnText: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#000" },
});
