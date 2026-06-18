import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Platform, ActivityIndicator, RefreshControl, Alert } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useGetOrders, useAcceptOrder, useOrderPreparing, useCallRider, getGetOrdersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useTheme } from "@/contexts/ThemeContext";

const ACCENT = "#F472B6";

const STEPS = [
  { key: "accepted", label: "รับงาน", icon: "check-circle" as const, color: "#60A5FA" },
  { key: "preparing", label: "เตรียมอาหาร", icon: "clock" as const, color: "#F59E0B" },
  { key: "calling_rider", label: "เรียกไรเดอร์", icon: "navigation" as const, color: "#34D399" },
];

const statusStepMap: Record<string, number> = {
  pending: -1, accepted: 0, preparing: 1, calling_rider: 2, picked_up: 2, delivered: 3, cancelled: -2,
};

export default function RestaurantOrders() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const qc = useQueryClient();
  const [filter, setFilter] = useState("active");

  const { data: orders, isLoading, refetch, isRefetching } = useGetOrders(
    { role: "restaurant" },
    { query: { refetchInterval: 8000 } }
  );

  const accept = useAcceptOrder();
  const preparing = useOrderPreparing();
  const callRider = useCallRider();

  const invalidate = () => qc.invalidateQueries({ queryKey: getGetOrdersQueryKey({ role: "restaurant" }) });

  const handleAccept = async (id: number) => { await accept.mutateAsync({ id }); invalidate(); };
  const handlePreparing = async (id: number) => { await preparing.mutateAsync({ id }); invalidate(); };
  const handleCallRider = async (id: number) => {
    Alert.alert("เรียกไรเดอร์", "กดเรียกไรเดอร์เมื่ออาหารใกล้เสร็จเท่านั้น เพื่อไม่ให้ไรเดอร์รอนาน", [
      { text: "ยกเลิก", style: "cancel" },
      { text: "เรียกไรเดอร์", onPress: async () => { await callRider.mutateAsync({ id }); invalidate(); } },
    ]);
  };

  const filtered = (orders || []).filter(o => {
    if (filter === "active") return ["pending", "accepted", "preparing", "calling_rider"].includes(o.status);
    if (filter === "done") return ["delivered", "picked_up"].includes(o.status);
    return o.status === "cancelled";
  });

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border, paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 12 }]}>
        <Text style={[styles.title, { color: ACCENT }]}>Hope Merchant</Text>
        <View style={[styles.liveIndicator, { backgroundColor: "#22C55E" + "22", borderColor: "#22C55E" + "44" }]}>
          <View style={[styles.liveDot, { backgroundColor: "#22C55E" }]} />
          <Text style={[styles.liveText, { color: "#22C55E" }]}>Live</Text>
        </View>
      </View>

      <View style={[styles.filterRow, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        {[["active", "งานใหม่"], ["done", "สำเร็จ"], ["cancelled", "ยกเลิก"]].map(([key, label]) => (
          <TouchableOpacity key={key} style={[styles.filterBtn, { borderBottomColor: filter === key ? ACCENT : "transparent" }]} onPress={() => setFilter(key)}>
            <Text style={[styles.filterLabel, { color: filter === key ? ACCENT : colors.textSecondary }]}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {isLoading ? <View style={styles.center}><ActivityIndicator color={ACCENT} /></View> : (
        <ScrollView contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 100) }]} refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={ACCENT} />}>
          {filtered.length === 0 ? (
            <View style={styles.empty}><Feather name="inbox" size={48} color={colors.mutedForeground} /><Text style={[styles.emptyText, { color: colors.textSecondary }]}>ไม่มีออเดอร์</Text></View>
          ) : [...filtered].reverse().map(order => {
            const stepIdx = statusStepMap[order.status] ?? -1;
            return (
              <View key={order.id} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.cardTop}>
                  <View>
                    <Text style={[styles.orderNum, { color: colors.text }]}>ออเดอร์ #{order.id}</Text>
                    <Text style={[styles.customerName, { color: colors.textSecondary }]}>{order.customerName || "ลูกค้า"} · {order.customerPhone}</Text>
                  </View>
                  <Text style={[styles.amount, { color: ACCENT }]}>฿{order.totalAmount}</Text>
                </View>

                <View style={[styles.divider, { backgroundColor: colors.border }]} />
                <View style={styles.itemsList}>
                  {order.items?.map((item, i) => (
                    <Text key={i} style={[styles.itemText, { color: colors.textSecondary }]}>• {item.name} x{item.quantity}</Text>
                  ))}
                </View>

                {order.noteToRestaurant && (
                  <View style={[styles.noteBox, { backgroundColor: colors.primary + "18", borderColor: colors.primary + "44" }]}>
                    <Feather name="message-square" size={12} color={colors.primary} />
                    <Text style={[styles.noteText, { color: colors.primary }]}>{order.noteToRestaurant}</Text>
                  </View>
                )}

                {order.status === "pending" || order.status === "accepted" || order.status === "preparing" ? (
                  <View style={styles.stepsRow}>
                    {STEPS.map((step, i) => (
                      <View key={step.key} style={styles.stepItem}>
                        <View style={[styles.stepCircle, { backgroundColor: stepIdx >= i ? step.color : colors.surface, borderColor: stepIdx >= i ? step.color : colors.border }]}>
                          <Feather name={step.icon} size={14} color={stepIdx >= i ? "#000" : colors.textSecondary} />
                        </View>
                        <Text style={[styles.stepLabel, { color: stepIdx >= i ? step.color : colors.mutedForeground }]}>{step.label}</Text>
                      </View>
                    ))}
                  </View>
                ) : null}

                <View style={styles.actionRow}>
                  {order.status === "pending" && (
                    <TouchableOpacity style={[styles.actionBtn, { backgroundColor: "#60A5FA", flex: 1 }]} onPress={() => handleAccept(order.id)}>
                      <Text style={styles.actionBtnText}>รับออเดอร์</Text>
                    </TouchableOpacity>
                  )}
                  {order.status === "accepted" && (
                    <TouchableOpacity style={[styles.actionBtn, { backgroundColor: "#F59E0B", flex: 1 }]} onPress={() => handlePreparing(order.id)}>
                      <Text style={styles.actionBtnText}>เริ่มเตรียมอาหาร</Text>
                    </TouchableOpacity>
                  )}
                  {order.status === "preparing" && (
                    <TouchableOpacity style={[styles.actionBtn, { backgroundColor: "#34D399", flex: 1 }]} onPress={() => handleCallRider(order.id)}>
                      <Feather name="navigation" size={14} color="#000" />
                      <Text style={styles.actionBtnText}>เรียกไรเดอร์</Text>
                    </TouchableOpacity>
                  )}
                  {order.status === "calling_rider" && (
                    <View style={[styles.waitingBadge, { backgroundColor: "#34D399" + "22", flex: 1 }]}>
                      <ActivityIndicator size="small" color="#34D399" />
                      <Text style={[styles.waitingText, { color: "#34D399" }]}>รอไรเดอร์...</Text>
                    </View>
                  )}
                </View>
              </View>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1 },
  title: { fontSize: 20, fontFamily: "Inter_700Bold" },
  liveIndicator: { flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 20, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 4 },
  liveDot: { width: 6, height: 6, borderRadius: 3 },
  liveText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  filterRow: { flexDirection: "row", borderBottomWidth: 1 },
  filterBtn: { flex: 1, alignItems: "center", paddingVertical: 12, borderBottomWidth: 2 },
  filterLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  list: { padding: 16, gap: 12 },
  empty: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 16, fontFamily: "Inter_400Regular" },
  card: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 12 },
  cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  orderNum: { fontSize: 16, fontFamily: "Inter_700Bold" },
  customerName: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  amount: { fontSize: 18, fontFamily: "Inter_700Bold" },
  divider: { height: 1 },
  itemsList: { gap: 4 },
  itemText: { fontSize: 13, fontFamily: "Inter_400Regular" },
  noteBox: { flexDirection: "row", gap: 6, alignItems: "flex-start", borderRadius: 8, borderWidth: 1, padding: 8 },
  noteText: { flex: 1, fontSize: 12, fontFamily: "Inter_400Regular" },
  stepsRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  stepItem: { alignItems: "center", gap: 6, flex: 1 },
  stepCircle: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center", borderWidth: 1.5 },
  stepLabel: { fontSize: 11, fontFamily: "Inter_500Medium", textAlign: "center" },
  actionRow: { flexDirection: "row", gap: 8 },
  actionBtn: { flexDirection: "row", gap: 6, borderRadius: 12, paddingVertical: 12, alignItems: "center", justifyContent: "center" },
  actionBtnText: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#000" },
  waitingBadge: { flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center", borderRadius: 12, paddingVertical: 12 },
  waitingText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
});
