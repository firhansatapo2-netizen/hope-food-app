import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Platform, ActivityIndicator, RefreshControl, Alert } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useGetAvailableJobs, useGetRiderBatchJobs, useRiderAcceptJob, useRiderPickup, useRiderDeliver, useShareJob, useGetNearbyRiders, getGetAvailableJobsQueryKey, getGetRiderBatchJobsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useTheme } from "@/contexts/ThemeContext";

const ACCENT = "#34D399";

const statusLabels: Record<string, string> = {
  calling_rider: "รอไรเดอร์", picked_up: "กำลังส่ง", delivered: "ส่งแล้ว",
};

export default function RiderHome() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const qc = useQueryClient();
  const [tab, setTab] = useState<"available" | "batch">("available");

  const { data: available, isLoading: loadingAvail, refetch: refetchAvail, isRefetching: isRefetchingAvail } = useGetAvailableJobs({}, { query: { refetchInterval: 10000 } });
  const { data: batch, isLoading: loadingBatch, refetch: refetchBatch } = useGetRiderBatchJobs({ query: { refetchInterval: 10000 } });

  const acceptJob = useRiderAcceptJob();
  const pickup = useRiderPickup();
  const deliver = useRiderDeliver();
  const shareJob = useShareJob();

  const handleAccept = async (orderId: number) => {
    await acceptJob.mutateAsync({ orderId });
    qc.invalidateQueries({ queryKey: getGetAvailableJobsQueryKey() });
    qc.invalidateQueries({ queryKey: getGetRiderBatchJobsQueryKey() });
  };

  const handlePickup = async (orderId: number) => {
    await pickup.mutateAsync({ id: orderId });
    qc.invalidateQueries({ queryKey: getGetRiderBatchJobsQueryKey() });
  };

  const handleDeliver = async (orderId: number) => {
    await deliver.mutateAsync({ id: orderId });
    qc.invalidateQueries({ queryKey: getGetRiderBatchJobsQueryKey() });
    qc.invalidateQueries({ queryKey: getGetAvailableJobsQueryKey() });
  };

  const batchCount = batch?.length || 0;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border, paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 12 }]}>
        <Text style={[styles.logo, { color: ACCENT }]}>HopeDrive</Text>
        <View style={[styles.batchBadge, { backgroundColor: batchCount >= 3 ? "#EF4444" : ACCENT }]}>
          <Feather name="package" size={14} color="#000" />
          <Text style={styles.batchText}>{batchCount}/3 งาน</Text>
        </View>
      </View>

      <View style={[styles.tabs, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        {[["available", "งานใหม่"], ["batch", "กำลังทำ"]].map(([key, label]) => (
          <TouchableOpacity key={key} style={[styles.tabBtn, { borderBottomColor: tab === key ? ACCENT : "transparent" }]} onPress={() => setTab(key as "available" | "batch")}>
            <Text style={[styles.tabLabel, { color: tab === key ? ACCENT : colors.textSecondary }]}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {tab === "available" ? (
        loadingAvail ? <View style={styles.center}><ActivityIndicator color={ACCENT} /></View> : (
          <ScrollView contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 100) }]} refreshControl={<RefreshControl refreshing={isRefetchingAvail} onRefresh={refetchAvail} tintColor={ACCENT} />}>
            {(!available || available.length === 0) ? (
              <View style={styles.empty}><Feather name="inbox" size={48} color={colors.mutedForeground} /><Text style={[styles.emptyText, { color: colors.textSecondary }]}>ไม่มีงานใหม่</Text></View>
            ) : available.map(job => (
              <View key={job.id} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.cardHeader}>
                  <View style={[styles.restIcon, { backgroundColor: ACCENT + "22" }]}>
                    <Feather name="home" size={20} color={ACCENT} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.restName, { color: colors.text }]}>{(job as any).restaurantName || `ร้าน #${job.restaurantId}`}</Text>
                    <Text style={[styles.addr, { color: colors.textSecondary }]} numberOfLines={1}>{job.deliveryAddress}</Text>
                    <Text style={[styles.amount, { color: ACCENT }]}>ค่าส่ง: ฿{job.deliveryFee}</Text>
                  </View>
                </View>
                {batchCount < 3 ? (
                  <TouchableOpacity style={[styles.actionBtn, { backgroundColor: ACCENT }]} onPress={() => handleAccept(job.id)} disabled={acceptJob.isPending}>
                    <Text style={styles.actionBtnText}>รับงาน</Text>
                  </TouchableOpacity>
                ) : (
                  <View style={[styles.actionBtn, { backgroundColor: colors.muted }]}>
                    <Text style={[styles.actionBtnText, { color: colors.textSecondary }]}>รับงานเต็มแล้ว (3/3)</Text>
                  </View>
                )}
              </View>
            ))}
          </ScrollView>
        )
      ) : (
        loadingBatch ? <View style={styles.center}><ActivityIndicator color={ACCENT} /></View> : (
          <ScrollView contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 100) }]}>
            {(!batch || batch.length === 0) ? (
              <View style={styles.empty}><Feather name="check-circle" size={48} color={colors.mutedForeground} /><Text style={[styles.emptyText, { color: colors.textSecondary }]}>ไม่มีงานที่กำลังทำ</Text></View>
            ) : batch.map(job => (
              <View key={job.id} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.cardHeader}>
                  <View style={[styles.restIcon, { backgroundColor: ACCENT + "22" }]}>
                    <Feather name="navigation" size={20} color={ACCENT} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.restName, { color: colors.text }]}>{(job as any).restaurantName || `ร้าน #${job.restaurantId}`}</Text>
                    <Text style={[styles.addr, { color: colors.textSecondary }]} numberOfLines={1}>{job.deliveryAddress}</Text>
                    <Text style={[styles.statusText, { color: ACCENT }]}>{statusLabels[job.status] || job.status}</Text>
                  </View>
                </View>

                {(job as any).restaurantPhotoUrl && (
                  <View style={[styles.photoNote, { backgroundColor: colors.surface }]}>
                    <Feather name="image" size={14} color={colors.textSecondary} />
                    <Text style={[styles.photoNoteText, { color: colors.textSecondary }]}>ดูรูปร้านเพื่อช่วยหาร้าน</Text>
                  </View>
                )}

                <View style={styles.actionRow}>
                  {job.status === "calling_rider" && (
                    <TouchableOpacity style={[styles.actionBtn, { backgroundColor: "#60A5FA", flex: 1 }]} onPress={() => handlePickup(job.id)}>
                      <Text style={styles.actionBtnText}>รับอาหารแล้ว</Text>
                    </TouchableOpacity>
                  )}
                  {job.status === "picked_up" && (
                    <TouchableOpacity style={[styles.actionBtn, { backgroundColor: "#22C55E", flex: 1 }]} onPress={() => handleDeliver(job.id)}>
                      <Text style={styles.actionBtnText}>ส่งแล้ว</Text>
                    </TouchableOpacity>
                  )}
                  {batch.length >= 3 && job.status === "calling_rider" && (
                    <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.primary + "44", flex: 0.7 }]} onPress={() => Alert.alert("แบ่งงาน", "ฟังก์ชันแบ่งงานให้ไรเดอร์คนอื่น")}>
                      <Text style={[styles.actionBtnText, { color: colors.text }]}>แบ่งงาน</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ))}
          </ScrollView>
        )
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1 },
  logo: { fontSize: 22, fontFamily: "Inter_700Bold" },
  batchBadge: { flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  batchText: { fontSize: 13, fontFamily: "Inter_700Bold", color: "#000" },
  tabs: { flexDirection: "row", borderBottomWidth: 1 },
  tabBtn: { flex: 1, alignItems: "center", paddingVertical: 14, borderBottomWidth: 2 },
  tabLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  list: { padding: 16, gap: 12 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  empty: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 16, fontFamily: "Inter_400Regular" },
  card: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 12 },
  cardHeader: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  restIcon: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  restName: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  addr: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  amount: { fontSize: 14, fontFamily: "Inter_700Bold", marginTop: 4 },
  statusText: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginTop: 4 },
  photoNote: { flexDirection: "row", gap: 6, alignItems: "center", borderRadius: 8, padding: 8 },
  photoNoteText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  actionRow: { flexDirection: "row", gap: 8 },
  actionBtn: { borderRadius: 12, paddingVertical: 12, alignItems: "center", justifyContent: "center", paddingHorizontal: 16 },
  actionBtnText: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#000" },
});
