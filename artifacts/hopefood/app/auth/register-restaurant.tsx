import React, { useState, useEffect, useCallback } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator,
  Platform, ScrollView, KeyboardAvoidingView, Image, Alert
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/contexts/AuthContext";
import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";

const ACCENT = "#F472B6";

const categories = ["อาหารไทย", "อาหารจีน", "อาหารญี่ปุ่น", "ฟาสต์ฟู้ด", "เครื่องดื่ม", "ขนมหวาน", "อื่นๆ"];

export default function RegisterRestaurant() {
  const { colors } = useTheme();
  const { registerRestaurant } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [form, setForm] = useState({
    ownerName: "", restaurantName: "", category: "อาหารไทย",
    phone: "", address: "", email: "", password: "", confirm: "",
  });
  const [storePhotoUri, setStorePhotoUri] = useState("");
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const set = (k: keyof typeof form) => (v: string) => setForm(p => ({ ...p, [k]: v }));

  // Read map pin result when returning from map-pin screen
  useFocusEffect(useCallback(() => {
    (async () => {
      const storedLat = await AsyncStorage.getItem("@map_lat");
      const storedLng = await AsyncStorage.getItem("@map_lng");
      if (storedLat && storedLng) {
        setLat(parseFloat(storedLat));
        setLng(parseFloat(storedLng));
        await AsyncStorage.removeItem("@map_lat");
        await AsyncStorage.removeItem("@map_lng");
      }
    })();
  }, []));

  const pickStorePhoto = async () => {
    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"], quality: 0.7, allowsEditing: true, aspect: [16, 9],
      });
      if (!result.canceled && result.assets[0]) setStorePhotoUri(result.assets[0].uri);
    } catch {
      try {
        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"], quality: 0.7, allowsEditing: true, aspect: [16, 9],
        });
        if (!result.canceled && result.assets[0]) setStorePhotoUri(result.assets[0].uri);
      } catch {
        Alert.alert("ไม่สามารถเปิดกล้องได้", "กรุณาอนุญาตการเข้าถึงกล้อง");
      }
    }
  };

  const handleRegister = async () => {
    if (!form.ownerName || !form.restaurantName || !form.phone || !form.address || !form.email || !form.password) {
      setError("กรุณากรอกข้อมูลให้ครบ"); return;
    }
    if (form.password !== form.confirm) { setError("รหัสผ่านไม่ตรงกัน"); return; }
    if (form.password.length < 6) { setError("รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร"); return; }
    setLoading(true); setError("");
    try {
      await registerRestaurant({
        ownerName: form.ownerName,
        restaurantName: form.restaurantName,
        category: form.category,
        phone: form.phone,
        address: form.address,
        email: form.email,
        password: form.password,
        lat: lat ?? undefined,
        lng: lng ?? undefined,
        storePhotoUri: storePhotoUri || undefined,
      });
      router.replace("/auth/pending" as any);
    } catch (e: any) {
      const msg = e?.message || "";
      if (msg.includes("email-already-in-use")) setError("อีเมลนี้ถูกใช้งานแล้ว กรุณากรอกรหัสผ่านของบัญชีที่มีอยู่");
      else if (msg.includes("มีบัญชี")) setError(msg);
      else if (msg.includes("wrong-password") || msg.includes("invalid-credential")) setError("รหัสผ่านไม่ถูกต้องสำหรับบัญชีนี้");
      else setError("สมัครไม่สำเร็จ กรุณาลองใหม่");
    } finally { setLoading(false); }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border, paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 12 }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color={colors.text} />
        </TouchableOpacity>
        <View style={{ flex: 1, alignItems: "center" }}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>สมัครร้านอาหาร</Text>
          <Text style={[styles.headerSub, { color: ACCENT }]}>Hope Merchant · GP เพียง 10%</Text>
        </View>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]} keyboardShouldPersistTaps="handled">

        {/* Store photo */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>รูปร้านค้า</Text>
          {storePhotoUri ? (
            <View>
              <Image source={{ uri: storePhotoUri }} style={styles.storePhoto} resizeMode="cover" />
              <TouchableOpacity style={[styles.rePhotoBtn, { borderColor: ACCENT }]} onPress={pickStorePhoto}>
                <Feather name="camera" size={14} color={ACCENT} />
                <Text style={[styles.reBtnText, { color: ACCENT }]}>ถ่ายใหม่</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity style={[styles.photoPlaceholder, { backgroundColor: ACCENT + "10", borderColor: ACCENT + "40" }]} onPress={pickStorePhoto}>
              <Feather name="camera" size={32} color={ACCENT} />
              <Text style={[styles.photoPlaceholderText, { color: ACCENT }]}>ถ่ายรูปหน้าร้าน</Text>
              <Text style={[styles.photoPlaceholderHint, { color: ACCENT + "99" }]}>แสดงให้เห็นป้ายร้านและบรรยากาศ</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Basic info */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>ข้อมูลร้านค้า</Text>
          {([
            ["ownerName", "ชื่อเจ้าของร้าน", "user", "words"],
            ["restaurantName", "ชื่อร้านอาหาร", "home", "words"],
            ["phone", "เบอร์โทรศัพท์ร้าน", "phone", "phone-pad"],
          ] as const).map(([key, placeholder, icon, kb]) => (
            <View key={key} style={[styles.inputRow, { borderBottomColor: colors.border }]}>
              <Feather name={icon as any} size={16} color={colors.mutedForeground} />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder={placeholder} placeholderTextColor={colors.mutedForeground}
                value={form[key]} onChangeText={set(key)} keyboardType={kb as any} autoCapitalize="words"
              />
            </View>
          ))}

          {/* Category */}
          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>ประเภทอาหาร</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 4 }}>
            <View style={styles.categoryRow}>
              {categories.map(cat => (
                <TouchableOpacity
                  key={cat}
                  style={[styles.catBtn, { borderColor: form.category === cat ? ACCENT : colors.border, backgroundColor: form.category === cat ? ACCENT + "18" : "transparent" }]}
                  onPress={() => set("category")(cat)}
                >
                  <Text style={[styles.catBtnText, { color: form.category === cat ? ACCENT : colors.text }]}>{cat}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Address + Map */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>ที่อยู่ร้าน</Text>
          <View style={[styles.inputRow, { borderBottomColor: colors.border }]}>
            <Feather name="map-pin" size={16} color={colors.mutedForeground} />
            <TextInput
              style={[styles.input, { color: colors.text }]}
              placeholder="ที่อยู่ร้าน (บ้านเลขที่ ซอย ถนน เขต จังหวัด)"
              placeholderTextColor={colors.mutedForeground}
              value={form.address} onChangeText={set("address")}
              multiline numberOfLines={2}
            />
          </View>

          {/* Map pin button */}
          <TouchableOpacity
            style={[styles.mapBtn, { backgroundColor: lat !== null ? "#22C55E18" : ACCENT + "18", borderColor: lat !== null ? "#22C55E44" : ACCENT + "44" }]}
            onPress={() => router.push("/auth/map-pin" as any)}
          >
            <Feather name="map-pin" size={18} color={lat !== null ? "#22C55E" : ACCENT} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.mapBtnText, { color: lat !== null ? "#22C55E" : ACCENT }]}>
                {lat !== null ? "ปักหมุดแล้ว ✓" : "ปักหมุดตำแหน่งร้าน"}
              </Text>
              {lat !== null ? (
                <Text style={[styles.mapBtnCoords, { color: "#22C55E99" }]}>
                  {lat.toFixed(5)}, {lng?.toFixed(5)}
                </Text>
              ) : (
                <Text style={[styles.mapBtnHint, { color: ACCENT + "99" }]}>กดเพื่อเปิดแผนที่และเลื่อนหมุด</Text>
              )}
            </View>
            <Feather name="chevron-right" size={16} color={lat !== null ? "#22C55E" : ACCENT} />
          </TouchableOpacity>
        </View>

        {/* Account info */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>ข้อมูลบัญชี</Text>
          {([
            ["email", "อีเมล", "mail", "email-address", false],
            ["password", "รหัสผ่าน (อย่างน้อย 6 ตัว)", "lock", "default", true],
            ["confirm", "ยืนยันรหัสผ่าน", "lock", "default", true],
          ] as const).map(([key, placeholder, icon, kb, secure]) => (
            <View key={key} style={[styles.inputRow, { borderBottomColor: colors.border }]}>
              <Feather name={icon as any} size={16} color={colors.mutedForeground} />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder={placeholder} placeholderTextColor={colors.mutedForeground}
                value={form[key]} onChangeText={set(key)}
                secureTextEntry={secure} keyboardType={kb as any} autoCapitalize="none"
              />
            </View>
          ))}
        </View>

        <View style={[styles.gpCard, { backgroundColor: ACCENT + "10", borderColor: ACCENT + "40" }]}>
          <Feather name="percent" size={16} color={ACCENT} />
          <Text style={[styles.gpText, { color: ACCENT }]}>GP เพียง 10% ต่อออเดอร์ · ต่ำกว่าแพลตฟอร์มอื่น</Text>
        </View>

        {error ? <Text style={[styles.error, { color: colors.destructive }]}>{error}</Text> : null}

        <TouchableOpacity style={[styles.submitBtn, { backgroundColor: ACCENT, opacity: loading ? 0.7 : 1 }]} onPress={handleRegister} disabled={loading}>
          {loading ? <ActivityIndicator color="#000" /> : (
            <><Feather name="send" size={16} color="#000" /><Text style={styles.submitBtnText}>ส่งใบสมัคร</Text></>
          )}
        </TouchableOpacity>

        <Text style={[styles.noteText, { color: colors.mutedForeground }]}>
          💡 หากมีอีเมลแล้ว (เช่น เป็นลูกค้าอยู่แล้ว) ใช้อีเมลและรหัสผ่านเดิมได้เลย
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1 },
  headerTitle: { fontSize: 16, fontFamily: "Inter_700Bold" },
  headerSub: { fontSize: 12, fontFamily: "Inter_500Medium" },
  content: { padding: 16, gap: 12 },
  section: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 10 },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_700Bold", marginBottom: 4 },
  fieldLabel: { fontSize: 13, fontFamily: "Inter_500Medium", marginTop: 4 },
  inputRow: { flexDirection: "row", alignItems: "center", gap: 10, borderBottomWidth: 1, paddingVertical: 8 },
  input: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular", paddingVertical: 4 },
  storePhoto: { width: "100%", height: 180, borderRadius: 12 },
  rePhotoBtn: { flexDirection: "row", gap: 6, alignItems: "center", justifyContent: "center", borderRadius: 10, borderWidth: 1, paddingVertical: 8, marginTop: 8 },
  reBtnText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  photoPlaceholder: { height: 140, borderRadius: 14, borderWidth: 2, borderStyle: "dashed", alignItems: "center", justifyContent: "center", gap: 8 },
  photoPlaceholderText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  photoPlaceholderHint: { fontSize: 12, fontFamily: "Inter_400Regular" },
  categoryRow: { flexDirection: "row", gap: 8, paddingVertical: 4 },
  catBtn: { borderRadius: 20, borderWidth: 1.5, paddingHorizontal: 14, paddingVertical: 7 },
  catBtnText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  mapBtn: { flexDirection: "row", gap: 12, alignItems: "center", borderRadius: 14, borderWidth: 1, padding: 14 },
  mapBtnText: { fontSize: 15, fontFamily: "Inter_700Bold" },
  mapBtnCoords: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  mapBtnHint: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  gpCard: { flexDirection: "row", gap: 8, alignItems: "center", borderRadius: 12, borderWidth: 1, padding: 12 },
  gpText: { fontSize: 13, fontFamily: "Inter_500Medium", flex: 1 },
  error: { fontSize: 13, textAlign: "center", fontFamily: "Inter_400Regular" },
  submitBtn: { flexDirection: "row", gap: 8, borderRadius: 14, paddingVertical: 14, alignItems: "center", justifyContent: "center" },
  submitBtnText: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#000" },
  noteText: { fontSize: 12, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 18 },
});
