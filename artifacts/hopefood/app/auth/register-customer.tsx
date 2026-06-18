import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Platform, ScrollView, KeyboardAvoidingView } from "react-native";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/contexts/AuthContext";

export default function RegisterCustomer() {
  const { colors } = useTheme();
  const { login } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const set = (k: keyof typeof form) => (v: string) => setForm(p => ({ ...p, [k]: v }));

  const handleRegister = async () => {
    if (!form.name || !form.email || !form.phone || !form.password) { setError("กรุณากรอกข้อมูลให้ครบ"); return; }
    if (form.password !== form.confirm) { setError("รหัสผ่านไม่ตรงกัน"); return; }
    setLoading(true); setError("");
    try {
      const domain = process.env.EXPO_PUBLIC_DOMAIN || "localhost";
      const res = await fetch(`https://${domain}/api/auth/register/customer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.name, email: form.email, phone: form.phone, password: form.password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "สมัครสมาชิกไม่ได้"); return; }
      await login(data.token, data.role, data.userId, data.status);
      router.replace("/(customer)/home" as any);
    } catch { setError("เชื่อมต่อเซิร์ฟเวอร์ไม่ได้"); }
    finally { setLoading(false); }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={[styles.container, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 20), paddingBottom: 40 }]} keyboardShouldPersistTaps="handled">
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>สมัครลูกค้า</Text>
        <Text style={[styles.subtitle, { color: colors.primary }]}>HopeFood</Text>
        <Text style={[styles.note, { color: colors.textSecondary }]}>สมัครเพื่อรับโค้ดส่วนลดและสิทธิพิเศษ (ไม่สมัครก็สั่งได้)</Text>

        <View style={[styles.form, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {[["name","ชื่อ-นามสกุล","person"], ["email","อีเมล","mail"], ["phone","เบอร์โทรศัพท์","phone"], ["password","รหัสผ่าน","lock"], ["confirm","ยืนยันรหัสผ่าน","lock"]] .map(([key, placeholder, icon]) => (
            <View key={key} style={styles.inputRow}>
              <Feather name={icon as keyof typeof Feather.glyphMap} size={16} color={colors.textSecondary} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { color: colors.text, borderBottomColor: colors.border }]}
                placeholder={placeholder} placeholderTextColor={colors.mutedForeground}
                value={form[key as keyof typeof form]}
                onChangeText={set(key as keyof typeof form)}
                secureTextEntry={key === "password" || key === "confirm"}
                keyboardType={key === "email" ? "email-address" : key === "phone" ? "phone-pad" : "default"}
                autoCapitalize="none"
              />
            </View>
          ))}
          {error ? <Text style={[styles.error, { color: colors.destructive }]}>{error}</Text> : null}
          <TouchableOpacity style={[styles.btn, { backgroundColor: colors.primary }]} onPress={handleRegister} disabled={loading}>
            {loading ? <ActivityIndicator color="#000" /> : <Text style={styles.btnText}>สมัครสมาชิก</Text>}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, paddingHorizontal: 20 },
  backBtn: { marginBottom: 16, width: 40 },
  title: { fontSize: 26, fontFamily: "Inter_700Bold" },
  subtitle: { fontSize: 18, fontFamily: "Inter_600SemiBold", marginTop: 4 },
  note: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 8, marginBottom: 20 },
  form: { borderRadius: 20, borderWidth: 1, padding: 20, gap: 4 },
  inputRow: { flexDirection: "row", alignItems: "center", paddingVertical: 4 },
  inputIcon: { marginRight: 10, width: 20 },
  input: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular", paddingVertical: 10, borderBottomWidth: 1 },
  error: { fontSize: 13, textAlign: "center" },
  btn: { borderRadius: 14, paddingVertical: 14, alignItems: "center", marginTop: 12 },
  btnText: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#000" },
});
