import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Platform, ActivityIndicator, TextInput, Alert } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useGetRiderEarnings, useRiderWithdraw, getGetRiderEarningsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useTheme } from "@/contexts/ThemeContext";

const ACCENT = "#34D399";
type Period = "daily" | "weekly" | "monthly";
const periodLabels: Record<Period, string> = { daily: "วันนี้", weekly: "สัปดาห์นี้", monthly: "เดือนนี้" };

export default function RiderEarnings() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const qc = useQueryClient();
  const [period, setPeriod] = useState<Period>("daily");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdrawLoading, setWithdrawLoading] = useState(false);

  const { data, isLoading } = useGetRiderEarnings({ period }, { query: { refetchInterval: 30000 } });
  const withdraw = useRiderWithdraw();

  const handleWithdraw = async () => {
    const amount = parseFloat(withdrawAmount);
    if (!amount || amount <= 0) return;
    setWithdrawLoading(true);
    try {
      const res = await withdraw.mutateAsync({ data: { amount } });
      Alert.alert("สำเร็จ", `โอนเงิน ฿${amount} สำเร็จ ยอดคงเหลือ ฿${res.newBalance}`);
      setWithdrawAmount("");
      qc.invalidateQueries({ queryKey: getGetRiderEarningsQueryKey({ period }) });
    } catch { Alert.alert("ผิดพลาด", "ยอดเงินไม่พอ"); }
    finally { setWithdrawLoading(false); }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border, paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 12 }]}>
        <Text style={[styles.title, { color: colors.text }]}>รายได้ของฉัน</Text>
      </View>
      {isLoading ? <View style={styles.center}><ActivityIndicator color={ACCENT} /></View> : (
        <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 100) }]}>
          <View style={styles.periodRow}>
            {(["daily", "weekly", "monthly"] as Period[]).map(p => (
              <TouchableOpacity key={p} style={[styles.periodBtn, { backgroundColor: period === p ? ACCENT : colors.card, borderColor: period === p ? ACCENT : colors.border }]} onPress={() => setPeriod(p)}>
                <Text style={[styles.periodText, { color: period === p ? "#000" : colors.textSecondary }]}>{periodLabels[p]}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.summaryRow}>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryValue, { color: ACCENT }]}>฿{(data?.totalEarnings || 0).toFixed(0)}</Text>
                <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>รายได้รวม</Text>
              </View>
              <View style={[styles.dividerV, { backgroundColor: colors.border }]} />
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryValue, { color: colors.text }]}>{data?.totalOrders || 0}</Text>
                <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>จำนวนงาน</Text>
              </View>
              <View style={[styles.dividerV, { backgroundColor: colors.border }]} />
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryValue, { color: colors.primary }]}>฿{(data?.balance || 0).toFixed(0)}</Text>
                <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>ยอดคงเหลือ</Text>
              </View>
            </View>
          </View>

          <View style={[styles.withdrawCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>ถอนเงิน</Text>
            <View style={styles.withdrawRow}>
              <TextInput
                style={[styles.withdrawInput, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
                value={withdrawAmount} onChangeText={setWithdrawAmount}
                placeholder="จำนวนเงิน" placeholderTextColor={colors.mutedForeground}
                keyboardType="numeric"
              />
              <TouchableOpacity style={[styles.withdrawBtn, { backgroundColor: ACCENT }]} onPress={handleWithdraw} disabled={withdrawLoading}>
                {withdrawLoading ? <ActivityIndicator color="#000" size="small" /> : <Text style={styles.withdrawBtnText}>ถอน</Text>}
              </TouchableOpacity>
            </View>
            <Text style={[styles.withdrawNote, { color: colors.textSecondary }]}>เงินจะโอนเข้าบัญชีทันทีหลังยืนยัน</Text>
          </View>

          {data?.dailyBreakdown && data.dailyBreakdown.length > 0 && (
            <View style={[styles.breakdownCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>รายละเอียด</Text>
              {data.dailyBreakdown.filter(d => d.orders > 0).map(d => (
                <View key={d.date} style={styles.breakdownRow}>
                  <Text style={[styles.breakdownDate, { color: colors.textSecondary }]}>{d.date}</Text>
                  <Text style={[styles.breakdownOrders, { color: colors.textSecondary }]}>{d.orders} งาน</Text>
                  <Text style={[styles.breakdownAmount, { color: ACCENT }]}>฿{d.amount.toFixed(0)}</Text>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1 },
  title: { fontSize: 22, fontFamily: "Inter_700Bold" },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  content: { padding: 16, gap: 12 },
  periodRow: { flexDirection: "row", gap: 8 },
  periodBtn: { flex: 1, borderRadius: 10, borderWidth: 1, paddingVertical: 10, alignItems: "center" },
  periodText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  summaryCard: { borderRadius: 16, borderWidth: 1, padding: 20 },
  summaryRow: { flexDirection: "row", justifyContent: "space-around", alignItems: "center" },
  summaryItem: { alignItems: "center", gap: 4 },
  summaryValue: { fontSize: 24, fontFamily: "Inter_700Bold" },
  summaryLabel: { fontSize: 12, fontFamily: "Inter_400Regular" },
  dividerV: { width: 1, height: 40 },
  withdrawCard: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 10 },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_700Bold" },
  withdrawRow: { flexDirection: "row", gap: 10 },
  withdrawInput: { flex: 1, borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 11, fontSize: 15, fontFamily: "Inter_400Regular" },
  withdrawBtn: { borderRadius: 12, paddingHorizontal: 20, alignItems: "center", justifyContent: "center" },
  withdrawBtnText: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#000" },
  withdrawNote: { fontSize: 12, fontFamily: "Inter_400Regular" },
  breakdownCard: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 10 },
  breakdownRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 4 },
  breakdownDate: { fontSize: 13, fontFamily: "Inter_400Regular", flex: 1 },
  breakdownOrders: { fontSize: 13, fontFamily: "Inter_400Regular", flex: 1, textAlign: "center" },
  breakdownAmount: { fontSize: 14, fontFamily: "Inter_700Bold" },
});
