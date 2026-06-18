import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Platform, ScrollView, KeyboardAvoidingView } from "react-native";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/contexts/AuthContext";

export default function RegisterRestaurant() {
  const { colors } = useTheme();
  const { login } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [form, setForm] = useState({ ownerName: "", restaurantName: "", email: "", phone: "", address: "", password: "" });
  const [photoUri, setPhotoUri] = useState("");
  const [pinned, setPinned] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const set = (k: keyof typeof form) => (v: string) => setForm(p => ({ ...p, [k]: v }));

  const pickPhoto = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: "images", quality: 0.8 });
    if (!res.canceled && res.assets[0]) setPhotoUri(res.assets[0].uri);
  };

  const handleRegister = async () => {
    if (!form.ownerName || !form.restaurantName || !form.email || !form.phone || !form.address || !form.password) {
      setError("กรุณากรอกข้อมูลให้ครบ"); return;
    }
    setLoading(true); setError("");
    try {
      const domain = process.env.EXPO_PUBLIC_DOMAIN || "localhost";
      const res = await fetch(`https://${domain}/api/auth/register/restaurant`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, photoUrl: photoUri || null, lat: 13.7563, lng: 100.5018 }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "สมัครไม่ได้"); return; }
      await login(data.token, data.role, data.userId, data.status);
      router.replace("/auth/pending" as any);
    } catch { setError("เชื่อมต่อเซิร์ฟเวอร์ไม่ได้"); }
    finally { setLoading(false); }
  };

  const fields: [keyof typeof form, string, string][] = [
    ["ownerName", "ชื่อเจ้าของร้าน", "person"],
    ["restaurantName", "ชื่อร้านอาหาร", "home"],
    ["email", "อีเมล", "mail"],
    ["phone", "เบอร์โทรศัพท์", "phone"],
    ["address", "ที่อยู่ร้าน", "map-pin"],
    ["password", "รหัสผ่าน", "lock"],
  ];

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={[styles.container, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 20), paddingBottom: 40 }]} keyboardShouldPersistTaps="handled">
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>สมัครร้านอาหาร</Text>
        <Text style={[styles.subtitle, { color: "#F472B6" }]}>Hope Merchant</Text>
        <View style={[styles.gpNotice, { backgroundColor: "#F472B6" + "22", borderColor: "#F472B6" + "44" }]}>
          <Feather name="percent" size={14} color="#F472B6" />
          <Text style={[styles.gpText, { color: "#F472B6" }]}>GP ต่ำเพียง 10% ต่อออเดอร์</Text>
        </View>

        <View style={[styles.form, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {fields.map(([key, label, icon]) => (
            <View key={key}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
                value={form[key]} onChangeText={set(key)} placeholder={label}
                placeholderTextColor={colors.mutedForeground} secureTextEntry={key === "password"}
                autoCapitalize="none"
                keyboardType={key === "email" ? "email-address" : key === "phone" ? "phone-pad" : "default"}
              />
            </View>
          ))}

          <Text style={[styles.label, { color: colors.textSecondary }]}>รูปร้านค้า</Text>
          <TouchableOpacity style={[styles.uploadBtn, { borderColor: colors.border, backgroundColor: colors.surface }]} onPress={pickPhoto}>
            <Feather name={photoUri ? "check-circle" : "camera"} size={18} color={photoUri ? "#F472B6" : colors.textSecondary} />
            <Text style={[styles.uploadText, { color: photoUri ? "#F472B6" : colors.textSecondary }]}>
              {photoUri ? "อัพโหลดรูปแล้ว" : "อัพโหลดรูปร้าน"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.uploadBtn, { borderColor: pinned ? "#F472B6" : colors.border, backgroundColor: colors.surface }]} onPress={() => setPinned(true)}>
            <Feather name="map-pin" size={18} color={pinned ? "#F472B6" : colors.textSecondary} />
            <Text style={[styles.uploadText, { color: pinned ? "#F472B6" : colors.textSecondary }]}>
              {pinned ? "ปักหมุดร้านแล้ว" : "ปักหมุดตำแหน่งร้าน"}
            </Text>
          </TouchableOpacity>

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
  backBtn: { marginBottom: 16, width: 40 },
  title: { fontSize: 26, fontFamily: "Inter_700Bold" },
  subtitle: { fontSize: 18, fontFamily: "Inter_600SemiBold", marginTop: 4 },
  gpNotice: { flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 10, borderWidth: 1, padding: 10, marginTop: 12, marginBottom: 16 },
  gpText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  form: { borderRadius: 20, borderWidth: 1, padding: 20, gap: 8 },
  label: { fontSize: 13, fontFamily: "Inter_500Medium", marginBottom: 4 },
  input: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 11, fontSize: 15, fontFamily: "Inter_400Regular", marginBottom: 4 },
  uploadBtn: { flexDirection: "row", alignItems: "center", gap: 10, borderRadius: 12, borderWidth: 1, padding: 14 },
  uploadText: { fontSize: 14, fontFamily: "Inter_400Regular" },
  error: { fontSize: 13, textAlign: "center" },
  btn: { borderRadius: 14, paddingVertical: 14, alignItems: "center", marginTop: 8 },
  btnText: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#000" },
});
