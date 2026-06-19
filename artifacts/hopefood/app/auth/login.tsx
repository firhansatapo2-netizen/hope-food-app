import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Platform, KeyboardAvoidingView, ScrollView, Alert } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/contexts/AuthContext";

const roleLabels: Record<string, string> = {
  customer: "HopeFood ลูกค้า",
  rider: "HopeDrive ไรเดอร์",
  restaurant: "Hope Merchant ร้านค้า",
  admin: "Admin",
};

const roleColors: Record<string, string> = {
  customer: "#FBBF24",
  rider: "#34D399",
  restaurant: "#F472B6",
  admin: "#A78BFA",
};

const demoCreds: Record<string, { email: string; password: string }> = {
  customer: { email: "customer@hopefood.app", password: "hope1234" },
  rider: { email: "rider@hopefood.app", password: "hope1234" },
  restaurant: { email: "merchant@hopefood.app", password: "hope1234" },
  admin: { email: "admin@hopefood.app", password: "admin1234" },
};

export default function LoginScreen() {
  const { colors } = useTheme();
  const { loginWithEmail } = useAuth();
  const router = useRouter();
  const { role = "customer" } = useLocalSearchParams<{ role: string }>();
  const insets = useSafeAreaInsets();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPass, setShowPass] = useState(false);

  const accent = roleColors[role] || "#FBBF24";

  const handleLogin = async () => {
    if (!email || !password) { setError("กรุณากรอกข้อมูลให้ครบ"); return; }
    setLoading(true); setError("");
    try {
      await loginWithEmail(email, password, role as any);
      if (role === "customer") router.replace("/(customer)/home" as any);
      else if (role === "rider") router.replace("/(rider)/home" as any);
      else if (role === "restaurant") router.replace("/(restaurant)/orders" as any);
      else if (role === "admin") router.replace("/(admin)/dashboard" as any);
    } catch (e: any) {
      const msg = e?.message || "";
      if (msg.includes("invalid-credential") || msg.includes("wrong-password") || msg.includes("user-not-found")) {
        setError("อีเมลหรือรหัสผ่านไม่ถูกต้อง");
      } else if (msg.startsWith("NO_ROLE:")) {
        const roleLabel = roleLabels[role] || role;
        setError(`บัญชีนี้ยังไม่ได้สมัคร ${roleLabel} — กดปุ่ม "สมัครสมาชิก" ด้านล่างเพื่อเพิ่มบทบาทนี้`);
      } else {
        setError("เข้าสู่ระบบไม่สำเร็จ กรุณาลองใหม่");
      }
    } finally { setLoading(false); }
  };

  const fillDemo = () => {
    const creds = demoCreds[role];
    if (creds) { setEmail(creds.email); setPassword(creds.password); }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={[styles.container, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 20), paddingBottom: insets.bottom + 20 }]} keyboardShouldPersistTaps="handled">
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color={colors.text} />
        </TouchableOpacity>

        <View style={styles.header}>
          <View style={[styles.iconBg, { backgroundColor: accent + "22" }]}>
            <Feather name="log-in" size={32} color={accent} />
          </View>
          <Text style={[styles.title, { color: colors.text }]}>เข้าสู่ระบบ</Text>
          <Text style={[styles.subtitle, { color: accent }]}>{roleLabels[role] || role}</Text>
        </View>

        <View style={[styles.form, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>อีเมล</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
            value={email} onChangeText={setEmail}
            placeholder="email@example.com" placeholderTextColor={colors.mutedForeground}
            keyboardType="email-address" autoCapitalize="none"
          />
          <Text style={[styles.label, { color: colors.textSecondary }]}>รหัสผ่าน</Text>
          <View style={styles.passRow}>
            <TextInput
              style={[styles.input, { flex: 1, backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
              value={password} onChangeText={setPassword}
              placeholder="รหัสผ่าน" placeholderTextColor={colors.mutedForeground}
              secureTextEntry={!showPass}
            />
            <TouchableOpacity onPress={() => setShowPass(!showPass)} style={styles.eyeBtn}>
              <Feather name={showPass ? "eye-off" : "eye"} size={18} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {error ? <Text style={[styles.error, { color: colors.destructive }]}>{error}</Text> : null}

          <TouchableOpacity style={[styles.btn, { backgroundColor: accent }]} onPress={handleLogin} disabled={loading}>
            {loading ? <ActivityIndicator color="#000" /> : <Text style={styles.btnText}>เข้าสู่ระบบ</Text>}
          </TouchableOpacity>

          <TouchableOpacity style={[styles.demoBtn, { borderColor: accent + "66" }]} onPress={fillDemo}>
            <Feather name="zap" size={14} color={accent} />
            <Text style={[styles.demoBtnText, { color: accent }]}>ใช้ข้อมูลทดสอบ</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.firebaseBadge, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Feather name="shield" size={12} color={colors.mutedForeground} />
          <Text style={[styles.firebaseText, { color: colors.mutedForeground }]}>ระบบ Auth โดย Firebase</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, paddingHorizontal: 20 },
  backBtn: { marginBottom: 16, width: 40 },
  header: { alignItems: "center", marginBottom: 28, gap: 8 },
  iconBg: { width: 72, height: 72, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 26, fontFamily: "Inter_700Bold" },
  subtitle: { fontSize: 15, fontFamily: "Inter_500Medium" },
  form: { borderRadius: 20, borderWidth: 1, padding: 20, gap: 8 },
  label: { fontSize: 13, fontFamily: "Inter_500Medium", marginTop: 4 },
  input: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, fontFamily: "Inter_400Regular" },
  passRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  eyeBtn: { padding: 8 },
  error: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center" },
  btn: { borderRadius: 14, paddingVertical: 14, alignItems: "center", marginTop: 8 },
  btnText: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#000" },
  demoBtn: { flexDirection: "row", gap: 6, alignItems: "center", justifyContent: "center", borderRadius: 14, borderWidth: 1, paddingVertical: 12, marginTop: 4 },
  demoBtnText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  firebaseBadge: { flexDirection: "row", gap: 6, alignItems: "center", justifyContent: "center", borderRadius: 10, borderWidth: 1, padding: 10, marginTop: 16 },
  firebaseText: { fontSize: 11, fontFamily: "Inter_400Regular" },
});
