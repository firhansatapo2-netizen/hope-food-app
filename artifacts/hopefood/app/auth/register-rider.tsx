import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Platform, ScrollView, KeyboardAvoidingView, Alert } from "react-native";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/contexts/AuthContext";

export default function RegisterRider() {
  const { colors } = useTheme();
  const { login } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", licensePlate: "" });
  const [idCardUri, setIdCardUri] = useState("");
  const [profileUri, setProfileUri] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const set = (k: keyof typeof form) => (v: string) => setForm(p => ({ ...p, [k]: v }));

  const pickImage = async (setter: (v: string) => void) => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: "images", quality: 0.8 });
    if (!res.canceled && res.assets[0]) setter(res.assets[0].uri);
  };

  const handleRegister = async () => {
    if (!form.name || !form.email || !form.phone || !form.password || !form.licensePlate) {
      setError("กรุณากรอกข้อมูลให้ครบ"); return;
    }
    setLoading(true); setError("");
    try {
      const domain = process.env.EXPO_PUBLIC_DOMAIN || "localhost";
      const res = await fetch(`https://${domain}/api/auth/register/rider`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, idCardUrl: idCardUri || null, profilePhotoUrl: profileUri || null, facePhotoUrl: profileUri || null }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "สมัครไม่ได้"); return; }
      await login(data.token, data.role, data.userId, data.status);
      router.replace("/auth/pending" as any);
    } catch { setError("เชื่อมต่อเซิร์ฟเวอร์ไม่ได้"); }
    finally { setLoading(false); }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={[styles.container, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 20), paddingBottom: 40 }]} keyboardShouldPersistTaps="handled">
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>สมัครไรเดอร์</Text>
        <Text style={[styles.subtitle, { color: "#34D399" }]}>HopeDrive</Text>

        <View style={[styles.form, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {[["name","ชื่อ-นามสกุล"], ["email","อีเมล"], ["phone","เบอร์โทรศัพท์"], ["password","รหัสผ่าน"], ["licensePlate","ทะเบียนรถ"]] .map(([key, label]) => (
            <View key={key}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
                value={form[key as keyof typeof form]} onChangeText={set(key as keyof typeof form)}
                placeholder={label} placeholderTextColor={colors.mutedForeground}
                secureTextEntry={key === "password"} autoCapitalize="none"
                keyboardType={key === "email" ? "email-address" : key === "phone" ? "phone-pad" : "default"}
              />
            </View>
          ))}

          <Text style={[styles.sectionTitle, { color: colors.text }]}>เอกสารประกอบ</Text>
          {[["บัตรประชาชน", idCardUri, setIdCardUri], ["รูปโปรไฟล์ / สแกนใบหน้า", profileUri, setProfileUri]].map(([label, uri, setter]) => (
            <TouchableOpacity key={label as string} style={[styles.uploadBtn, { borderColor: colors.border, backgroundColor: colors.surface }]} onPress={() => pickImage(setter as (v: string) => void)}>
              <Feather name={(uri as string) ? "check-circle" : "camera"} size={18} color={(uri as string) ? "#34D399" : colors.textSecondary} />
              <Text style={[styles.uploadText, { color: (uri as string) ? "#34D399" : colors.textSecondary }]}>
                {(uri as string) ? `${label}: อัพโหลดแล้ว` : `อัพโหลด${label}`}
              </Text>
            </TouchableOpacity>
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
  backBtn: { marginBottom: 16, width: 40 },
  title: { fontSize: 26, fontFamily: "Inter_700Bold" },
  subtitle: { fontSize: 18, fontFamily: "Inter_600SemiBold", marginTop: 4, marginBottom: 20 },
  form: { borderRadius: 20, borderWidth: 1, padding: 20, gap: 8 },
  label: { fontSize: 13, fontFamily: "Inter_500Medium", marginBottom: 4 },
  input: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 11, fontSize: 15, fontFamily: "Inter_400Regular" },
  sectionTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold", marginTop: 8 },
  uploadBtn: { flexDirection: "row", alignItems: "center", gap: 10, borderRadius: 12, borderWidth: 1, padding: 14 },
  uploadText: { fontSize: 14, fontFamily: "Inter_400Regular" },
  error: { fontSize: 13, textAlign: "center" },
  btn: { borderRadius: 14, paddingVertical: 14, alignItems: "center", marginTop: 8 },
  btnText: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#000" },
});
