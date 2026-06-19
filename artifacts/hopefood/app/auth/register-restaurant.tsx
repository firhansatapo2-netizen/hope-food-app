import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Platform, ScrollView, KeyboardAvoidingView } from "react-native";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/contexts/AuthContext";

export default function RegisterRestaurant() {
  const { colors } = useTheme();
  const { registerRestaurant } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [form, setForm] = useState({ ownerName: "", restaurantName: "", email: "", phone: "", address: "", password: "", confirm: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const set = (k: keyof typeof form) => (v: string) => setForm(p => ({ ...p, [k]: v }));

  const handleRegister = async () => {
    if (!form.ownerName || !form.restaurantName || !form.email || !form.phone || !form.address || !form.password) { setError("กรุณากรอกข้อมูลให้ครบ"); return; }
    if (form.password !== form.confirm) { setError("รหัสผ่านไม่ตรงกัน"); return; }
    if (form.password.length < 6) { setError("รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร"); return; }
    setLoading(true); setError("");
    try {
      await registerRestaurant({ ownerName: form.ownerName, restaurantName: form.restaurantName, email: form.email, phone: form.phone, address: form.address, password: form.password });
      router.replace("/auth/pending" as any);
    } catch (e: any) {
      const msg = e?.message || "";
      if (msg.includes("email-already-in-use")) setError("อีเมลนี้ถูกใช้งานแล้ว");
      else setError("สมัครสมาชิกไม่สำเร็จ กรุณาลองใหม่");
    } finally { setLoading(false); }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={[styles.container, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 20), paddingBottom: 40 }]} keyboardShouldPersistTaps="handled">
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.header}>
          <View style={[styles.iconBg, { backgroundColor: "#F472B622" }]}>
            <Feather name="home" size={30} color="#F472B6" />
          </View>
          <Text style={[styles.title, { color: colors.text }]}>สมัครร้านอาหาร</Text>
          <Text style={[styles.subtitle, { color: "#F472B6" }]}>Hope Merchant</Text>
          <View style={[styles.gpBadge, { backgroundColor: "#F472B618", borderColor: "#F472B644" }]}>
            <Feather name="percent" size={12} color="#F472B6" />
            <Text style={[styles.gpText, { color: "#F472B6" }]}>GP ต่ำเพียง 10% ต่อออเดอร์</Text>
          </View>
        </View>
        <View style={[styles.form, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {([
            ["ownerName","ชื่อเจ้าของร้าน","user","default"],
            ["restaurantName","ชื่อร้านอาหาร","home","default"],
            ["email","อีเมล","mail","email-address"],
            ["phone","เบอร์โทรศัพท์","phone","phone-pad"],
            ["address","ที่อยู่ร้าน","map-pin","default"],
            ["password","รหัสผ่าน","lock","default"],
            ["confirm","ยืนยันรหัสผ่าน","lock","default"],
          ] as const).map(([key, placeholder, icon, kb]) => (
            <View key={key} style={styles.inputRow}>
              <Feather name={icon as any} size={16} color={colors.mutedForeground} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { color: colors.text, borderBottomColor: colors.border }]}
                placeholder={placeholder} placeholderTextColor={colors.mutedForeground}
                value={form[key as keyof typeof form]} onChangeText={set(key as keyof typeof form)}
                secureTextEntry={key === "password" || key === "confirm"}
                keyboardType={kb as any} autoCapitalize="none"
              />
            </View>
          ))}
          {error ? <Text style={[styles.error, { color: colors.destructive }]}>{error}</Text> : null}
          <TouchableOpacity style={[styles.btn, { backgroundColor: "#F472B6" }]} onPress={handleRegister} disabled={loading}>
            {loading ? <ActivityIndicator color="#000" /> : <Text style={styles.btnText}>ส่งใบสมัคร</Text>}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, paddingHorizontal: 20 },
  backBtn: { marginBottom: 12, width: 40 },
  header: { alignItems: "center", marginBottom: 24, gap: 6 },
  iconBg: { width: 64, height: 64, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 24, fontFamily: "Inter_700Bold" },
  subtitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  gpBadge: { flexDirection: "row", gap: 6, alignItems: "center", borderRadius: 10, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 6 },
  gpText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  form: { borderRadius: 20, borderWidth: 1, padding: 20, gap: 4 },
  inputRow: { flexDirection: "row", alignItems: "center", paddingVertical: 4 },
  inputIcon: { marginRight: 10, width: 20 },
  input: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular", paddingVertical: 10, borderBottomWidth: 1 },
  error: { fontSize: 13, textAlign: "center", marginTop: 4 },
  btn: { borderRadius: 14, paddingVertical: 14, alignItems: "center", marginTop: 12 },
  btnText: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#000" },
});
