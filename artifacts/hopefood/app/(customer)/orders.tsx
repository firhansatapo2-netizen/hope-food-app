import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Platform, RefreshControl, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useGetCustomerOrders } from "@workspace/api-client-react";
import { useTheme } from "@/contexts/ThemeContext";

const statusLabels: Record<string, string> = {
  pending: "รอร้านยืนยัน", accepted: "ร้านยืนยันแล้ว", preparing: "กำลังเตรียมอาหาร",
  calling_rider: "เรียกไรเดอร์", picked_up: "ไรเดอร์รับแล้ว", delivered: "ส่งแล้ว", cancelled: "ยกเลิก",
};

const statusColors: Record<string, string> = {
  pending: "#F59E0B", accepted: "#60A5FA", preparing: "#818CF8",
  calling_rider: "#F472B6", picked_up: "#34D399", delivered: "#22C55E", cancelled: "#EF4444",
};

export default function CustomerOrders() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data: orders, isLoading, refetch, isRefetching } = useGetCustomerOrders({ query: { refetchInterval: 15000 } });

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {isLoading ? <View style={styles.center}><ActivityIndicator color={colors.primary} /></View> : (
        <ScrollView contentContainerStyle={[styles.list, { paddingTop: Platform.OS === "web" ? insets.top + 67 : 0, paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 100) }]} refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />}>
          {(!orders || orders.length === 0) ? (
            <View style={styles.empty}><Feather name="inbox" size={48} color={colors.mutedForeground} /><Text style={[styles.emptyText, { color: colors.textSecondary }]}>ยังไม่มีคำสั่งซื้อ</Text></View>
          ) : [...orders].reverse().map(order => (
            <View key={order.id} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.cardTop}>
                <View>
                  <Text style={[styles.restName, { color: colors.text }]}>{order.restaurantName || `ร้าน #${order.restaurantId}`}</Text>
                  <Text style={[styles.date, { color: colors.textSecondary }]}>{new Date(order.createdAt).toLocaleDateString("th-TH")}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: (statusColors[order.status] || "#888") + "22" }]}>
                  <Text style={[styles.statusText, { color: statusColors[order.status] || "#888" }]}>{statusLabels[order.status] || order.status}</Text>
                </View>
              </View>
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <View style={styles.orderInfo}>
                <Text style={[styles.items, { color: colors.textSecondary }]}>{order.items?.map(i => `${i.name} x${i.quantity}`).join(", ")}</Text>
                <Text style={[styles.total, { color: colors.primary }]}>฿{order.totalAmount}</Text>
              </View>
              {order.riderName && order.status !== "delivered" && (
                <View style={[styles.riderInfo, { backgroundColor: colors.surface }]}>
                  <Feather name="navigation" size={14} color={colors.textSecondary} />
                  <Text style={[styles.riderText, { color: colors.textSecondary }]}>ไรเดอร์: {order.riderName} · {order.riderPhone}</Text>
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
  list: { padding: 16, gap: 12 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  empty: { alignItems: "center", paddingTop: 80, gap: 12 },
  emptyText: { fontSize: 16, fontFamily: "Inter_400Regular" },
  card: { borderRadius: 16, borderWidth: 1, overflow: "hidden" },
  cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", padding: 16 },
  restName: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  date: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  statusBadge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  statusText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  divider: { height: 1 },
  orderInfo: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", padding: 16 },
  items: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular", marginRight: 8 },
  total: { fontSize: 16, fontFamily: "Inter_700Bold" },
  riderInfo: { flexDirection: "row", gap: 6, alignItems: "center", paddingHorizontal: 16, paddingVertical: 10 },
  riderText: { fontSize: 13, fontFamily: "Inter_400Regular" },
});
