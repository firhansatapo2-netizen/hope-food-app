import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Platform, ActivityIndicator, TextInput, Modal, Alert, Switch } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useGetMyMenu, useCreateMenuItem, useUpdateMenuItem, useDeleteMenuItem, getGetMyMenuQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useTheme } from "@/contexts/ThemeContext";

const ACCENT = "#F472B6";

export default function RestaurantMenu() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const qc = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const [form, setForm] = useState({ name: "", description: "", price: "", category: "" });

  const { data: menu, isLoading } = useGetMyMenu();
  const createItem = useCreateMenuItem();
  const updateItem = useUpdateMenuItem();
  const deleteItem = useDeleteMenuItem();

  const invalidate = () => qc.invalidateQueries({ queryKey: getGetMyMenuQueryKey() });

  const openAdd = () => { setForm({ name: "", description: "", price: "", category: "" }); setEditItem(null); setShowModal(true); };
  const openEdit = (item: any) => { setForm({ name: item.name, description: item.description || "", price: String(item.price), category: item.category || "" }); setEditItem(item); setShowModal(true); };

  const handleSave = async () => {
    if (!form.name || !form.price) { Alert.alert("กรุณากรอกชื่อเมนูและราคา"); return; }
    const data = { name: form.name, description: form.description || null, price: parseFloat(form.price), category: form.category || null };
    if (editItem) {
      await updateItem.mutateAsync({ id: editItem.id, data });
    } else {
      await createItem.mutateAsync({ data });
    }
    invalidate();
    setShowModal(false);
  };

  const handleToggle = async (item: any) => {
    await updateItem.mutateAsync({ id: item.id, data: { available: !item.available } });
    invalidate();
  };

  const handleDelete = (item: any) => {
    Alert.alert("ลบเมนู", `ลบ "${item.name}" ออกจากเมนู?`, [
      { text: "ยกเลิก", style: "cancel" },
      { text: "ลบ", style: "destructive", onPress: async () => { await deleteItem.mutateAsync({ id: item.id }); invalidate(); } },
    ]);
  };

  const categories = [...new Set((menu || []).map(m => m.category || "อื่นๆ"))];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border, paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 12 }]}>
        <Text style={[styles.title, { color: colors.text }]}>เมนูอาหาร</Text>
        <TouchableOpacity style={[styles.addBtn, { backgroundColor: ACCENT }]} onPress={openAdd}>
          <Feather name="plus" size={18} color="#000" />
          <Text style={styles.addBtnText}>เพิ่มเมนู</Text>
        </TouchableOpacity>
      </View>

      {isLoading ? <View style={styles.center}><ActivityIndicator color={ACCENT} /></View> : (
        <ScrollView contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 100) }]}>
          {(!menu || menu.length === 0) ? (
            <View style={styles.empty}><Feather name="book-open" size={48} color={colors.mutedForeground} /><Text style={[styles.emptyText, { color: colors.textSecondary }]}>ยังไม่มีเมนู กด + เพิ่มเมนูได้เลย</Text></View>
          ) : categories.map(cat => (
            <View key={cat}>
              <Text style={[styles.catLabel, { color: colors.textSecondary }]}>{cat}</Text>
              {(menu || []).filter(m => (m.category || "อื่นๆ") === cat).map(item => (
                <View key={item.id} style={[styles.menuCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.itemName, { color: colors.text }]}>{item.name}</Text>
                    {item.description && <Text style={[styles.itemDesc, { color: colors.textSecondary }]}>{item.description}</Text>}
                    <Text style={[styles.itemPrice, { color: ACCENT }]}>฿{item.price}</Text>
                  </View>
                  <View style={styles.actions}>
                    <Switch value={item.available} onValueChange={() => handleToggle(item)} trackColor={{ true: ACCENT, false: colors.border }} thumbColor="#fff" />
                    <TouchableOpacity onPress={() => openEdit(item)} style={styles.iconBtn}><Feather name="edit-2" size={16} color={colors.textSecondary} /></TouchableOpacity>
                    <TouchableOpacity onPress={() => handleDelete(item)} style={styles.iconBtn}><Feather name="trash-2" size={16} color={colors.destructive} /></TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          ))}
        </ScrollView>
      )}

      <Modal visible={showModal} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowModal(false)}>
        <View style={[styles.modal, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>{editItem ? "แก้ไขเมนู" : "เพิ่มเมนูใหม่"}</Text>
            <TouchableOpacity onPress={() => setShowModal(false)}><Feather name="x" size={22} color={colors.text} /></TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={styles.modalContent} keyboardShouldPersistTaps="handled">
            {[["name","ชื่อเมนู*"], ["description","รายละเอียด"], ["price","ราคา (บาท)*"], ["category","หมวดหมู่"]].map(([key, label]) => (
              <View key={key}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
                  value={form[key as keyof typeof form]} onChangeText={v => setForm(p => ({ ...p, [key]: v }))}
                  placeholder={label} placeholderTextColor={colors.mutedForeground}
                  keyboardType={key === "price" ? "numeric" : "default"}
                />
              </View>
            ))}
            <TouchableOpacity style={[styles.saveBtn, { backgroundColor: ACCENT }]} onPress={handleSave} disabled={createItem.isPending || updateItem.isPending}>
              {(createItem.isPending || updateItem.isPending) ? <ActivityIndicator color="#000" /> : <Text style={styles.saveBtnText}>{editItem ? "บันทึก" : "เพิ่มเมนู"}</Text>}
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1 },
  title: { fontSize: 20, fontFamily: "Inter_700Bold" },
  addBtn: { flexDirection: "row", gap: 6, alignItems: "center", borderRadius: 12, paddingHorizontal: 14, paddingVertical: 8 },
  addBtnText: { fontSize: 13, fontFamily: "Inter_700Bold", color: "#000" },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  list: { padding: 16, gap: 8 },
  empty: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 15, fontFamily: "Inter_400Regular", textAlign: "center" },
  catLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8, marginTop: 8 },
  menuCard: { flexDirection: "row", alignItems: "center", borderRadius: 14, borderWidth: 1, padding: 14, gap: 12, marginBottom: 8 },
  itemName: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  itemDesc: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  itemPrice: { fontSize: 14, fontFamily: "Inter_700Bold", marginTop: 4 },
  actions: { flexDirection: "row", gap: 8, alignItems: "center" },
  iconBtn: { padding: 6 },
  modal: { flex: 1 },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 20, borderBottomWidth: 1 },
  modalTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  modalContent: { padding: 20, gap: 12 },
  label: { fontSize: 13, fontFamily: "Inter_500Medium", marginBottom: 4 },
  input: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 11, fontSize: 15, fontFamily: "Inter_400Regular" },
  saveBtn: { borderRadius: 14, paddingVertical: 14, alignItems: "center", marginTop: 8 },
  saveBtnText: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#000" },
});
