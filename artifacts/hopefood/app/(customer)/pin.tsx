import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Platform, ActivityIndicator, TextInput } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/contexts/ThemeContext";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";

export default function PinScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { items, total, clearCart } = useCart();
  const { firebaseUser } = useAuth();
  const params = useLocalSearchParams<{ name: string; phone: string; noteRider: string; noteRest: string; payMethod: string; restaurantId: string }>();
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [pinned, setPinned] = useState(false);

  const handleConfirm = async () => {
    if (!address) { return; }
    setLoading(true);
    try {
      const domain = process.env.EXPO_PUBLIC_DOMAIN || "localhost";
      const orderItems = items.map(i => ({ menuItemId: i.menuItemId, quantity: i.quantity }));
      const res = await fetch(`https://${domain}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${await firebaseUser?.getIdToken()}` },
        body: JSON.stringify({
          restaurantId: parseInt(params.restaurantId || "1"),
          items: orderItems,
          paymentMethod: params.payMethod || "cash",
          deliveryAddress: address,
          deliveryLat: 13.7563,
          deliveryLng: 100.5018,
          customerName: params.name,
          customerPhone: params.phone,
          noteToRider: params.noteRider || null,
          noteToRestaurant: params.noteRest || null,
        }),
      });
      if (res.ok) {
        clearCart();
        router.replace("/(customer)/orders" as any);
      }
    } catch { }
    finally { setLoading(false); }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border, paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 12 }]}>
        <TouchableOpacity onPress={() => router.back()}><Feather name="arrow-left" size={22} color={colors.text} /></TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>ยืนยันที่อยู่จัดส่ง</Text>
        <View style={{ width: 22 }} />
      </View>

      <View style={{ flex: 1, padding: 20, gap: 16 }}>
        <View style={[styles.mapPlaceholder, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="map" size={48} color={colors.primary} />
          <Text style={[styles.mapText, { color: colors.text }]}>แผนที่ตำแหน่งจัดส่ง</Text>
          <TouchableOpacity style={[styles.pinBtn, { backgroundColor: pinned ? "#22C55E" : colors.primary }]} onPress={() => setPinned(true)}>
            <Feather name="map-pin" size={16} color="#000" />
            <Text style={styles.pinBtnText}>{pinned ? "ปักหมุดแล้ว" : "ปักหมุดตำแหน่ง"}</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>ที่อยู่จัดส่ง (กรอกให้ชัดเจน)</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
            value={address} onChangeText={setAddress}
            placeholder="บ้านเลขที่ ซอย ถนน แขวง เขต จังหวัด"
            placeholderTextColor={colors.mutedForeground}
            multiline numberOfLines={3}
          />
        </View>

        <View style={[styles.noteBox, { backgroundColor: colors.primary + "18", borderColor: colors.primary + "44" }]}>
          <Feather name="info" size={14} color={colors.primary} />
          <Text style={[styles.noteText, { color: colors.primary }]}>โปรดตรวจสอบที่อยู่ให้ถูกต้องเพื่อป้องกันปัญหาการจัดส่ง</Text>
        </View>
      </View>

      <View style={[styles.footer, { backgroundColor: colors.surface, borderTopColor: colors.border, paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 12) }]}>
        <TouchableOpacity style={[styles.confirmBtn, { backgroundColor: colors.primary, opacity: (!address || !pinned) ? 0.5 : 1 }]} onPress={handleConfirm} disabled={loading || !address || !pinned}>
          {loading ? <ActivityIndicator color="#000" /> : <><Feather name="check-circle" size={18} color="#000" /><Text style={styles.confirmBtnText}>ยืนยันคำสั่งซื้อ</Text></>}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1 },
  headerTitle: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  mapPlaceholder: { height: 200, borderRadius: 16, borderWidth: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  mapText: { fontSize: 16, fontFamily: "Inter_500Medium" },
  pinBtn: { flexDirection: "row", gap: 8, alignItems: "center", borderRadius: 12, paddingHorizontal: 16, paddingVertical: 10 },
  pinBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: "#000" },
  section: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 8 },
  label: { fontSize: 13, fontFamily: "Inter_500Medium" },
  input: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 11, fontSize: 14, fontFamily: "Inter_400Regular" },
  noteBox: { flexDirection: "row", gap: 8, alignItems: "flex-start", borderRadius: 12, borderWidth: 1, padding: 12 },
  noteText: { flex: 1, fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 18 },
  footer: { paddingHorizontal: 16, paddingTop: 12, borderTopWidth: 1 },
  confirmBtn: { borderRadius: 14, paddingVertical: 14, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  confirmBtnText: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#000" },
});
