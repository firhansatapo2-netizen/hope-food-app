import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Platform, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/contexts/ThemeContext";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";

type PayMethod = "qr" | "cash" | "credit_card";

const payLabels: Record<PayMethod, string> = { qr: "QR Code", cash: "เงินสด (ปลายทาง)", credit_card: "บัตรเครดิต" };
const payIcons: Record<PayMethod, keyof typeof Feather.glyphMap> = { qr: "grid", cash: "dollar-sign", credit_card: "credit-card" };

export default function CheckoutScreen() {
  const { colors } = useTheme();
  const { items, total, restaurantId, restaurantName, clearCart } = useCart();
  const { firebaseUser } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [noteRider, setNoteRider] = useState("");
  const [noteRest, setNoteRest] = useState("");
  const [payMethod, setPayMethod] = useState<PayMethod>("cash");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const deliveryFee = 30;

  const handleOrder = () => {
    if (!name || !phone) { setError("กรุณากรอกชื่อและเบอร์โทร"); return; }
    router.push({ pathname: "/(customer)/pin" as any, params: { name, phone, noteRider, noteRest, payMethod, restaurantId } });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border, paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 12 }]}>
        <TouchableOpacity onPress={() => router.back()}><Feather name="arrow-left" size={22} color={colors.text} /></TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>ชำระเงิน</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + (Platform.OS === "web" ? 100 : 120) }]}>
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>{restaurantName}</Text>
          {items.map(item => (
            <View key={item.menuItemId} style={styles.itemRow}>
              <Text style={[styles.itemName, { color: colors.text }]}>{item.name} x{item.quantity}</Text>
              <Text style={[styles.itemPrice, { color: colors.primary }]}>฿{item.price * item.quantity}</Text>
            </View>
          ))}
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.itemRow}>
            <Text style={[styles.itemName, { color: colors.textSecondary }]}>ค่าส่ง</Text>
            <Text style={[styles.itemPrice, { color: colors.textSecondary }]}>฿{deliveryFee}</Text>
          </View>
          <View style={styles.itemRow}>
            <Text style={[styles.totalLabel, { color: colors.text }]}>รวมทั้งหมด</Text>
            <Text style={[styles.totalPrice, { color: colors.primary }]}>฿{total + deliveryFee}</Text>
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>ข้อมูลผู้รับ</Text>
          <TextInput style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]} value={name} onChangeText={setName} placeholder="ชื่อ-นามสกุล" placeholderTextColor={colors.mutedForeground} />
          <TextInput style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]} value={phone} onChangeText={setPhone} placeholder="เบอร์โทรศัพท์" placeholderTextColor={colors.mutedForeground} keyboardType="phone-pad" />
          <TextInput style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]} value={noteRider} onChangeText={setNoteRider} placeholder="โน้ตถึงไรเดอร์ (เช่น โทรก่อนส่ง)" placeholderTextColor={colors.mutedForeground} />
          <TextInput style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]} value={noteRest} onChangeText={setNoteRest} placeholder="โน้ตถึงร้านค้า (เช่น ไม่เผ็ด)" placeholderTextColor={colors.mutedForeground} />
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>วิธีชำระเงิน</Text>
          {(["qr", "cash", "credit_card"] as PayMethod[]).map(m => (
            <TouchableOpacity key={m} style={[styles.payOption, { borderColor: payMethod === m ? colors.primary : colors.border, backgroundColor: payMethod === m ? colors.primary + "18" : "transparent" }]} onPress={() => setPayMethod(m)}>
              <Feather name={payIcons[m]} size={18} color={payMethod === m ? colors.primary : colors.textSecondary} />
              <Text style={[styles.payLabel, { color: payMethod === m ? colors.primary : colors.text }]}>{payLabels[m]}</Text>
              {payMethod === m && <Feather name="check-circle" size={16} color={colors.primary} style={{ marginLeft: "auto" }} />}
            </TouchableOpacity>
          ))}
        </View>

        {error ? <Text style={[styles.error, { color: colors.destructive }]}>{error}</Text> : null}
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: colors.surface, borderTopColor: colors.border, paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 12) }]}>
        <TouchableOpacity style={[styles.orderBtn, { backgroundColor: colors.primary }]} onPress={handleOrder} disabled={loading}>
          {loading ? <ActivityIndicator color="#000" /> : <><Feather name="map-pin" size={18} color="#000" /><Text style={styles.orderBtnText}>ต่อไป — ปักหมุดที่อยู่</Text></>}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1 },
  headerTitle: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  content: { padding: 16, gap: 12 },
  section: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 10 },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_700Bold", marginBottom: 4 },
  itemRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  itemName: { fontSize: 14, fontFamily: "Inter_400Regular" },
  itemPrice: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  totalLabel: { fontSize: 16, fontFamily: "Inter_700Bold" },
  totalPrice: { fontSize: 18, fontFamily: "Inter_700Bold" },
  divider: { height: 1, marginVertical: 4 },
  input: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 11, fontSize: 14, fontFamily: "Inter_400Regular" },
  payOption: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 12, borderWidth: 1.5, padding: 14 },
  payLabel: { fontSize: 14, fontFamily: "Inter_500Medium" },
  error: { fontSize: 13, textAlign: "center" },
  footer: { paddingHorizontal: 16, paddingTop: 12, borderTopWidth: 1 },
  orderBtn: { borderRadius: 14, paddingVertical: 14, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  orderBtnText: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#000" },
});
