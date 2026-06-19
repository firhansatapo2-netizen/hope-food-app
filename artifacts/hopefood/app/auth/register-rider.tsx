import React, { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator,
  Platform, ScrollView, KeyboardAvoidingView, Image, Alert
} from "react-native";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/contexts/AuthContext";
import * as ImagePicker from "expo-image-picker";

const ACCENT = "#34D399";

type Step = 1 | 2 | 3;

const vehicleTypes = ["มอเตอร์ไซค์", "รถยนต์", "จักรยาน"];

interface PhotoField {
  key: "profilePhotoUri" | "idCardPhotoUri" | "licensePhotoUri" | "facePhotoUri";
  label: string;
  icon: keyof typeof Feather.glyphMap;
  hint: string;
  selfie: boolean;
}

const photoFields: PhotoField[] = [
  { key: "profilePhotoUri", label: "รูปโปรไฟล์", icon: "user", hint: "ถ่ายรูปหน้าตรง พื้นหลังสีอ่อน", selfie: true },
  { key: "idCardPhotoUri", label: "รูปบัตรประชาชน", icon: "credit-card", hint: "วางบัตรบนพื้นขาว ให้เห็นชัดเจน", selfie: false },
  { key: "licensePhotoUri", label: "รูปใบขับขี่", icon: "file-text", hint: "ถ่ายให้เห็นทั้งใบอย่างชัดเจน", selfie: false },
  { key: "facePhotoUri", label: "แสกนใบหน้า (Selfie)", icon: "aperture", hint: "ถ่ายหน้าตรง ใบหน้าชัดเจน แสงพอดี", selfie: true },
];

export default function RegisterRider() {
  const { colors } = useTheme();
  const { registerRider } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [step, setStep] = useState<Step>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Step 1: Personal info
  const [personal, setPersonal] = useState({
    name: "", phone: "", idCardNumber: "", email: "", password: "", confirm: "",
  });
  // Step 2: Vehicle
  const [vehicle, setVehicle] = useState({
    vehicleType: "มอเตอร์ไซค์", vehicleBrand: "", vehicleModel: "", vehiclePlate: "", vehicleColor: "",
  });
  // Step 3: Photos
  const [photos, setPhotos] = useState<Record<string, string>>({});

  const setP = (k: keyof typeof personal) => (v: string) => setPersonal(p => ({ ...p, [k]: v }));
  const setV = (k: keyof typeof vehicle) => (v: string) => setVehicle(p => ({ ...p, [k]: v }));

  const pickPhoto = async (field: PhotoField) => {
    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        quality: 0.6,
        allowsEditing: true,
        aspect: field.selfie ? [1, 1] : [4, 3],
      });
      if (!result.canceled && result.assets[0]) {
        setPhotos(p => ({ ...p, [field.key]: result.assets[0].uri }));
      }
    } catch {
      // Camera not available (e.g. web) — try gallery
      try {
        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          quality: 0.6,
          allowsEditing: true,
          aspect: field.selfie ? [1, 1] : [4, 3],
        });
        if (!result.canceled && result.assets[0]) {
          setPhotos(p => ({ ...p, [field.key]: result.assets[0].uri }));
        }
      } catch (e2) {
        Alert.alert("ไม่สามารถเปิดกล้องได้", "กรุณาอนุญาตการเข้าถึงกล้อง");
      }
    }
  };

  const validateStep1 = () => {
    if (!personal.name || !personal.phone || !personal.idCardNumber || !personal.email || !personal.password) {
      setError("กรุณากรอกข้อมูลให้ครบ"); return false;
    }
    if (personal.idCardNumber.length !== 13 || !/^\d+$/.test(personal.idCardNumber)) {
      setError("เลขบัตรประชาชนต้องเป็นตัวเลข 13 หลัก"); return false;
    }
    if (personal.password !== personal.confirm) { setError("รหัสผ่านไม่ตรงกัน"); return false; }
    if (personal.password.length < 6) { setError("รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร"); return false; }
    return true;
  };

  const validateStep2 = () => {
    if (!vehicle.vehicleBrand || !vehicle.vehicleModel || !vehicle.vehiclePlate || !vehicle.vehicleColor) {
      setError("กรุณากรอกข้อมูลยานพาหนะให้ครบ"); return false;
    }
    return true;
  };

  const nextStep = () => {
    setError("");
    if (step === 1 && validateStep1()) setStep(2);
    else if (step === 2 && validateStep2()) setStep(3);
  };

  const handleSubmit = async () => {
    setLoading(true); setError("");
    try {
      await registerRider({
        ...personal, ...vehicle,
        profilePhotoUri: photos.profilePhotoUri,
        idCardPhotoUri: photos.idCardPhotoUri,
        licensePhotoUri: photos.licensePhotoUri,
        facePhotoUri: photos.facePhotoUri,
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
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border, paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 12 }]}>
        <TouchableOpacity onPress={() => step === 1 ? router.back() : setStep((step - 1) as Step)}>
          <Feather name="arrow-left" size={22} color={colors.text} />
        </TouchableOpacity>
        <View style={{ flex: 1, alignItems: "center" }}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>สมัครไรเดอร์</Text>
          <Text style={[styles.headerSub, { color: ACCENT }]}>HopeDrive</Text>
        </View>
        <View style={{ width: 22 }} />
      </View>

      {/* Step indicator */}
      <View style={[styles.stepRow, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        {["ข้อมูลส่วนตัว", "ยานพาหนะ", "เอกสาร"].map((label, i) => {
          const s = (i + 1) as Step;
          const active = step === s;
          const done = step > s;
          return (
            <View key={label} style={styles.stepItem}>
              <View style={[styles.stepCircle, { backgroundColor: done ? ACCENT : active ? ACCENT + "33" : colors.muted, borderColor: done || active ? ACCENT : colors.border }]}>
                {done ? <Feather name="check" size={12} color="#000" /> : <Text style={[styles.stepNum, { color: active ? ACCENT : colors.mutedForeground }]}>{s}</Text>}
              </View>
              <Text style={[styles.stepLabel, { color: active || done ? ACCENT : colors.mutedForeground }]}>{label}</Text>
            </View>
          );
        })}
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]} keyboardShouldPersistTaps="handled">

        {/* ---- STEP 1: Personal Info ---- */}
        {step === 1 && (
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>ข้อมูลส่วนตัว</Text>

            {([
              ["name", "ชื่อ-นามสกุล", "user", "words", false],
              ["phone", "เบอร์โทรศัพท์", "phone", "phone-pad", false],
              ["idCardNumber", "เลขบัตรประชาชน 13 หลัก", "credit-card", "numeric", false],
              ["email", "อีเมล", "mail", "email-address", false],
              ["password", "รหัสผ่าน (อย่างน้อย 6 ตัว)", "lock", "default", true],
              ["confirm", "ยืนยันรหัสผ่าน", "lock", "default", true],
            ] as const).map(([key, placeholder, icon, kb, secure]) => (
              <View key={key} style={[styles.inputRow, { borderBottomColor: colors.border }]}>
                <Feather name={icon as any} size={16} color={colors.mutedForeground} />
                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  placeholder={placeholder} placeholderTextColor={colors.mutedForeground}
                  value={personal[key]} onChangeText={setP(key)}
                  secureTextEntry={secure} keyboardType={kb as any}
                  autoCapitalize="none" maxLength={key === "idCardNumber" ? 13 : undefined}
                />
              </View>
            ))}
          </View>
        )}

        {/* ---- STEP 2: Vehicle ---- */}
        {step === 2 && (
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>ข้อมูลยานพาหนะ</Text>

            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>ประเภทยานพาหนะ</Text>
            <View style={styles.vehicleTypeRow}>
              {vehicleTypes.map(type => (
                <TouchableOpacity
                  key={type}
                  style={[styles.typeBtn, { borderColor: vehicle.vehicleType === type ? ACCENT : colors.border, backgroundColor: vehicle.vehicleType === type ? ACCENT + "18" : "transparent" }]}
                  onPress={() => setVehicle(v => ({ ...v, vehicleType: type }))}
                >
                  <Feather name={type === "มอเตอร์ไซค์" ? "navigation" : type === "รถยนต์" ? "truck" : "wind"} size={18} color={vehicle.vehicleType === type ? ACCENT : colors.textSecondary} />
                  <Text style={[styles.typeBtnText, { color: vehicle.vehicleType === type ? ACCENT : colors.text }]}>{type}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {([
              ["vehicleBrand", "ยี่ห้อรถ (เช่น Honda, Toyota)", "tag"],
              ["vehicleModel", "รุ่นรถ (เช่น Wave, Yaris)", "box"],
              ["vehiclePlate", "หมายเลขทะเบียน (เช่น กข 1234)", "hash"],
              ["vehicleColor", "สีรถ (เช่น ดำ, แดง, ขาว)", "droplet"],
            ] as const).map(([key, placeholder, icon]) => (
              <View key={key} style={[styles.inputRow, { borderBottomColor: colors.border }]}>
                <Feather name={icon as any} size={16} color={colors.mutedForeground} />
                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  placeholder={placeholder} placeholderTextColor={colors.mutedForeground}
                  value={vehicle[key]} onChangeText={setV(key)}
                  autoCapitalize="words"
                />
              </View>
            ))}
          </View>
        )}

        {/* ---- STEP 3: Documents & Photos ---- */}
        {step === 3 && (
          <View style={{ gap: 12 }}>
            <View style={[styles.infoBanner, { backgroundColor: ACCENT + "14", borderColor: ACCENT + "40" }]}>
              <Feather name="info" size={14} color={ACCENT} />
              <Text style={[styles.infoBannerText, { color: ACCENT }]}>รูปภาพใช้เพื่อยืนยันตัวตน เจ้าหน้าที่จะตรวจสอบภายใน 1-2 วันทำการ</Text>
            </View>

            {photoFields.map(field => (
              <View key={field.key} style={[styles.photoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.photoHeader}>
                  <View style={[styles.photoIconBg, { backgroundColor: ACCENT + "18" }]}>
                    <Feather name={field.icon} size={20} color={ACCENT} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.photoLabel, { color: colors.text }]}>{field.label}</Text>
                    <Text style={[styles.photoHint, { color: colors.textSecondary }]}>{field.hint}</Text>
                  </View>
                  {photos[field.key] && <Feather name="check-circle" size={20} color="#22C55E" />}
                </View>

                {photos[field.key] ? (
                  <View>
                    <Image source={{ uri: photos[field.key] }} style={styles.photoPreview} resizeMode="cover" />
                    <TouchableOpacity style={[styles.rePhotoBtn, { borderColor: ACCENT }]} onPress={() => pickPhoto(field)}>
                      <Feather name="camera" size={14} color={ACCENT} />
                      <Text style={[styles.rePhotoBtnText, { color: ACCENT }]}>ถ่ายใหม่</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <TouchableOpacity style={[styles.pickPhotoBtn, { backgroundColor: ACCENT }]} onPress={() => pickPhoto(field)}>
                    <Feather name={field.selfie ? "camera" : "upload"} size={16} color="#000" />
                    <Text style={styles.pickPhotoBtnText}>{field.selfie ? "เปิดกล้องถ่ายรูป" : "ถ่าย / เลือกรูป"}</Text>
                  </TouchableOpacity>
                )}
              </View>
            ))}
          </View>
        )}

        {error ? <Text style={[styles.error, { color: colors.destructive }]}>{error}</Text> : null}

        {step < 3 ? (
          <TouchableOpacity style={[styles.nextBtn, { backgroundColor: ACCENT }]} onPress={nextStep}>
            <Text style={styles.nextBtnText}>ถัดไป</Text>
            <Feather name="arrow-right" size={16} color="#000" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={[styles.nextBtn, { backgroundColor: ACCENT, opacity: loading ? 0.7 : 1 }]} onPress={handleSubmit} disabled={loading}>
            {loading ? <ActivityIndicator color="#000" /> : (
              <><Feather name="send" size={16} color="#000" /><Text style={styles.nextBtnText}>ส่งใบสมัคร</Text></>
            )}
          </TouchableOpacity>
        )}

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
  stepRow: { flexDirection: "row", borderBottomWidth: 1, paddingHorizontal: 8, paddingVertical: 12 },
  stepItem: { flex: 1, alignItems: "center", gap: 4 },
  stepCircle: { width: 24, height: 24, borderRadius: 12, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  stepNum: { fontSize: 11, fontFamily: "Inter_700Bold" },
  stepLabel: { fontSize: 10, fontFamily: "Inter_500Medium" },
  content: { padding: 16, gap: 12 },
  section: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 10 },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_700Bold", marginBottom: 4 },
  fieldLabel: { fontSize: 13, fontFamily: "Inter_500Medium", marginTop: 4 },
  inputRow: { flexDirection: "row", alignItems: "center", gap: 10, borderBottomWidth: 1, paddingVertical: 8 },
  input: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular", paddingVertical: 4 },
  vehicleTypeRow: { flexDirection: "row", gap: 8, flexWrap: "wrap", marginBottom: 8 },
  typeBtn: { flexDirection: "row", gap: 6, alignItems: "center", borderRadius: 12, borderWidth: 1.5, paddingHorizontal: 12, paddingVertical: 8 },
  typeBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  infoBanner: { flexDirection: "row", gap: 8, alignItems: "flex-start", borderRadius: 12, borderWidth: 1, padding: 12 },
  infoBannerText: { flex: 1, fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 18 },
  photoCard: { borderRadius: 16, borderWidth: 1, padding: 14, gap: 12 },
  photoHeader: { flexDirection: "row", gap: 12, alignItems: "center" },
  photoIconBg: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  photoLabel: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  photoHint: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  photoPreview: { width: "100%", height: 160, borderRadius: 12 },
  rePhotoBtn: { flexDirection: "row", gap: 6, alignItems: "center", justifyContent: "center", borderRadius: 10, borderWidth: 1, paddingVertical: 8, marginTop: 8 },
  rePhotoBtnText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  pickPhotoBtn: { flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center", borderRadius: 12, paddingVertical: 12 },
  pickPhotoBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: "#000" },
  error: { fontSize: 13, textAlign: "center", fontFamily: "Inter_400Regular" },
  nextBtn: { flexDirection: "row", gap: 8, borderRadius: 14, paddingVertical: 14, alignItems: "center", justifyContent: "center" },
  nextBtnText: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#000" },
  noteText: { fontSize: 12, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 18 },
});
