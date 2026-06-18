import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Platform } from "react-native";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/contexts/AuthContext";

export default function PendingScreen() {
  const { colors } = useTheme();
  const { logout } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const handleLogout = async () => {
    await logout();
    router.replace("/" as any);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top + (Platform.OS === "web" ? 67 : 40), paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 20) }]}>
      <View style={[styles.iconBg, { backgroundColor: colors.primary + "22" }]}>
        <Feather name="clock" size={48} color={colors.primary} />
      </View>
      <Text style={[styles.title, { color: colors.text }]}>รอการอนุมัติ</Text>
      <Text style={[styles.body, { color: colors.textSecondary }]}>
        ใบสมัครของคุณอยู่ระหว่างการตรวจสอบโดยทีมงาน HopeFood{"\n\n"}
        เราจะแจ้งผลการอนุมัติทางอีเมลที่คุณลงทะเบียนไว้{"\n\n"}
        โดยปกติใช้เวลา 1-3 วันทำการ
      </Text>
      <View style={[styles.infoBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Feather name="info" size={16} color={colors.primary} />
        <Text style={[styles.infoText, { color: colors.textSecondary }]}>
          หากมีคำถามติดต่อ support@hopefood.th
        </Text>
      </View>
      <TouchableOpacity style={[styles.btn, { borderColor: colors.border }]} onPress={handleLogout}>
        <Feather name="log-out" size={16} color={colors.textSecondary} />
        <Text style={[styles.btnText, { color: colors.textSecondary }]}>ออกจากระบบ</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 32, gap: 20 },
  iconBg: { width: 100, height: 100, borderRadius: 28, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 24, fontFamily: "Inter_700Bold", textAlign: "center" },
  body: { fontSize: 15, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 24 },
  infoBox: { flexDirection: "row", gap: 8, alignItems: "flex-start", borderRadius: 12, borderWidth: 1, padding: 14, width: "100%" },
  infoText: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 20 },
  btn: { flexDirection: "row", gap: 8, alignItems: "center", borderRadius: 12, borderWidth: 1, paddingVertical: 12, paddingHorizontal: 20 },
  btnText: { fontSize: 14, fontFamily: "Inter_500Medium" },
});
