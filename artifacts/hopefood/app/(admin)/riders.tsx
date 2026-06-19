import React, { useState, useEffect, useCallback } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Platform, ActivityIndicator, RefreshControl, Alert } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { collection, query, where, getDocs, doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useTheme } from "@/contexts/ThemeContext";

const ACCENT = "#34D399";

interface Rider {
  uid: string;
  name: string;
  email: string;
  phone: string;
  licensePlate: string;
  accountStatus: string;
  createdAt: any;
  rating?: number;
  totalDeliveries?: number;
}

export default function AdminRiders() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState("pending");
  const [riders, setRiders] = useState<Rider[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchRiders = useCallback(async (showRefresh = false) => {
    if (showRefresh) setIsRefreshing(true);
    else setIsLoading(true);
    try {
      const q = query(collection(db, "users"), where("role", "==", "rider"));
      const snap = await getDocs(q);
      const all = snap.docs.map(d => ({ uid: d.id, ...d.data() } as Rider));
      const data = all.filter(r => r.accountStatus === filter);
      data.sort((a, b) => {
        const ta = a.createdAt?.seconds ?? 0;
        const tb = b.createdAt?.seconds ?? 0;
        return tb - ta;
      });
      setRiders(data);
    } catch (e) {
      console.warn("fetch riders error", e);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [filter]);

  useEffect(() => { fetchRiders(); }, [fetchRiders]);

  const handleDecision = (uid: string, name: string, status: "approved" | "rejected") => {
    Alert.alert(
      status === "approved" ? "อนุมัติไรเดอร์" : "ปฏิเสธไรเดอร์",
      `${status === "approved" ? "อนุมัติ" : "ปฏิเสธ"} "${name}"?`,
      [
        { text: "ยกเลิก", style: "cancel" },
        {
          text: status === "approved" ? "อนุมัติ" : "ปฏิเสธ",
          style: status === "rejected" ? "destructive" : "default",
          onPress: async () => {
            try {
              await updateDoc(doc(db, "users", uid), { accountStatus: status });
              setRiders(prev => prev.filter(r => r.uid !== uid));
            } catch (e) {
              Alert.alert("เกิดข้อผิดพลาด", "กรุณาลองใหม่อีกครั้ง");
            }
          }
        },
      ]
    );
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

      {isLoading ? <View style={styles.center}><ActivityIndicator color={ACCENT} size="large" /></View> : (
        <ScrollView
          contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 100) }]}
          refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={() => fetchRiders(true)} tintColor={ACCENT} />}
        >
          {riders.length === 0 ? (
            <View style={styles.empty}>
              <Feather name="navigation" size={48} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>ไม่มีไรเดอร์{filter === "pending" ? "รอนุมัติ" : filter === "approved" ? "ที่อนุมัติแล้ว" : "ที่ถูกปฏิเสธ"}</Text>
            </View>
          ) : riders.map(rider => (
            <View key={rider.uid} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.cardTop}>
                <View style={[styles.avatar, { backgroundColor: ACCENT + "22" }]}>
                  <Feather name="user" size={22} color={ACCENT} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.name, { color: colors.text }]}>{rider.name}</Text>
                  <Text style={[styles.email, { color: colors.textSecondary }]}>{rider.email}</Text>
                  <Text style={[styles.info, { color: colors.textSecondary }]}>ทะเบียน: {rider.licensePlate} · โทร: {rider.phone}</Text>
                  {rider.rating !== undefined && (
                    <View style={styles.statsRow}>
                      <View style={[styles.statBadge, { backgroundColor: ACCENT + "18" }]}>
                        <Feather name="star" size={11} color={ACCENT} />
                        <Text style={[styles.statText, { color: ACCENT }]}>{(rider.rating).toFixed(1)}</Text>
                      </View>
                      <View style={[styles.statBadge, { backgroundColor: colors.primary + "18" }]}>
                        <Feather name="package" size={11} color={colors.primary} />
                        <Text style={[styles.statText, { color: colors.primary }]}>{rider.totalDeliveries ?? 0} งาน</Text>
                      </View>
                    </View>
                  )}
                </View>
              </View>

              {rider.createdAt && (
                <Text style={[styles.date, { color: colors.mutedForeground }]}>
                  สมัคร: {new Date(rider.createdAt.seconds * 1000).toLocaleDateString("th-TH")}
                </Text>
              )}

              {filter === "pending" && (
                <View style={styles.actionRow}>
                  <TouchableOpacity style={[styles.rejectBtn, { borderColor: colors.destructive }]} onPress={() => handleDecision(rider.uid, rider.name, "rejected")}>
                    <Feather name="x" size={14} color={colors.destructive} />
                    <Text style={[styles.rejectText, { color: colors.destructive }]}>ปฏิเสธ</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.approveBtn, { backgroundColor: ACCENT }]} onPress={() => handleDecision(rider.uid, rider.name, "approved")}>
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
  statsRow: { flexDirection: "row", gap: 6, marginTop: 4 },
  statBadge: { flexDirection: "row", gap: 4, alignItems: "center", borderRadius: 6, paddingHorizontal: 6, paddingVertical: 3 },
  statText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  date: { fontSize: 12, fontFamily: "Inter_400Regular" },
  actionRow: { flexDirection: "row", gap: 8 },
  rejectBtn: { flex: 1, flexDirection: "row", gap: 6, alignItems: "center", justifyContent: "center", borderRadius: 12, borderWidth: 1, paddingVertical: 10 },
  rejectText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  approveBtn: { flex: 1, flexDirection: "row", gap: 6, alignItems: "center", justifyContent: "center", borderRadius: 12, paddingVertical: 10 },
  approveBtnText: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#000" },
});
