import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Platform, ScrollView, KeyboardAvoidingView } from "react-native";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/contexts/AuthContext";

export default function RegisterRider() {
  const { colors } = useTheme();
  const { registerRider } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [form, setForm] = useState({ name: "", email: "", phone: "", licensePlate: "", password: "", confirm: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const set = (k: keyof typeof form) => (v: string) => setForm(p => ({ ...p, [k]: v }));

  const handleRegister = async () => {
    if (!form.name || !form.email || !form.phone || !form.licensePlate || !form.password) { setError("กรุณากรอกข้อมูลให้ครบ"); return; }
    if (form.password !== form.confirm) { setError("รหัสผ่านไม่ตรงกัน"); return; }
    if (form.password.length < 6) { setError("รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร"); return; }
    setLoading(true); setError("");
    try {
      await registerRider({ name: form.name, email: form.email, phone: form.phone, licensePlate: form.licensePlate, password: form.password });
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
          <View style={[styles.iconBg, { backgroundColor: "#34D39922" }]}>
            <Feather name="navigation" size={30} color="#34D399" />
          </View>
          <Text style={[styles.title, { color: colors.text }]}>สมัครไรเดอร์</Text>
          <Text style={[styles.subtitle, { color: "#34D399" }]}>HopeDrive</Text>
          <Text style={[styles.note, { color: colors.textSecondary }]}>รอการอนุมัติจากแอดมิน 1-2 วันทำการ</Text>
        </View>
        <View style={[styles.form, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {([["name","ชื่อ-นามสกุล","user","default"], ["email","อีเมล","mail","email-address"], ["phone","เบอร์โทรศัพท์","phone","phone-pad"], ["licensePlate","ทะเบียนรถ","tag","default"], ["password","รหัสผ่าน","lock","default"], ["confirm","ยืนยันรหัสผ่าน","lock","default"]] as const).map(([key, placeholder, icon, kb]) => (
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
          <TouchableOpacity style={[styles.btn, { backgroundColor: "#34D399" }]} onPress={handleRegister} disabled={loading}>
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
  note: { fontSize: 12, fontFamily: "Inter_400Regular", textAlign: "center" },
  form: { borderRadius: 20, borderWidth: 1, padding: 20, gap: 4 },
  inputRow: { flexDirection: "row", alignItems: "center", paddingVertical: 4 },
  inputIcon: { marginRight: 10, width: 20 },
  input: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular", paddingVertical: 10, borderBottomWidth: 1 },
  error: { fontSize: 13, textAlign: "center", marginTop: 4 },
  btn: { borderRadius: 14, paddingVertical: 14, alignItems: "center", marginTop: 12 },
  btnText: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#000" },
});
