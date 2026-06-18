import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, TextInput, ActivityIndicator, Platform, RefreshControl } from "react-native";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useGetRestaurants, useGetRestaurantMenu } from "@workspace/api-client-react";
import { useTheme } from "@/contexts/ThemeContext";
import { useCart } from "@/contexts/CartContext";

export default function CustomerHome() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { itemCount, restaurantId: cartRestId } = useCart();
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const { data: restaurants, isLoading, refetch, isRefetching } = useGetRestaurants({});

  const filtered = (restaurants || []).filter(r =>
    r.restaurantName.toLowerCase().includes(search.toLowerCase()) ||
    r.address?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border, paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 12 }]}>
        <View style={styles.headerTop}>
          <Text style={[styles.logo, { color: colors.primary }]}>HopeFood</Text>
          {itemCount > 0 && (
            <TouchableOpacity style={[styles.cartBtn, { backgroundColor: colors.primary }]} onPress={() => router.push("/(customer)/checkout" as any)}>
              <Feather name="shopping-cart" size={18} color="#000" />
              <Text style={styles.cartCount}>{itemCount}</Text>
            </TouchableOpacity>
          )}
        </View>
        <View style={[styles.searchBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput style={[styles.searchInput, { color: colors.text }]} value={search} onChangeText={setSearch} placeholder="ค้นหาร้านอาหาร..." placeholderTextColor={colors.mutedForeground} />
        </View>
      </View>

      {isLoading ? (
        <View style={styles.center}><ActivityIndicator color={colors.primary} size="large" /></View>
      ) : (
        <ScrollView contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 100) }]} refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />}>
          {filtered.length === 0 ? (
            <View style={styles.empty}>
              <Feather name="coffee" size={48} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>ไม่พบร้านอาหาร</Text>
            </View>
          ) : filtered.map(rest => (
            <RestaurantCard key={rest.id} restaurant={rest} colors={colors} onPress={() => setSelectedId(selectedId === rest.id ? null : rest.id)} expanded={selectedId === rest.id} router={router} />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

function RestaurantCard({ restaurant, colors, onPress, expanded, router }: any) {
  const { data: menu } = useGetRestaurantMenu(restaurant.id, { query: { enabled: expanded } });
  const { addItem } = useCart();

  return (
    <TouchableOpacity style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.cardHeader}>
        <View style={[styles.restIcon, { backgroundColor: colors.primary + "22" }]}>
          <Feather name="home" size={24} color={colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.restName, { color: colors.text }]}>{restaurant.restaurantName}</Text>
          <Text style={[styles.restAddr, { color: colors.textSecondary }]} numberOfLines={1}>{restaurant.address}</Text>
          <View style={styles.row}>
            <Feather name="star" size={12} color={colors.warning} />
            <Text style={[styles.rating, { color: colors.textSecondary }]}>{(restaurant.rating || 0).toFixed(1)} · {restaurant.totalOrders || 0} ออเดอร์</Text>
          </View>
        </View>
        <Feather name={expanded ? "chevron-up" : "chevron-down"} size={18} color={colors.textSecondary} />
      </View>

      {expanded && menu && (
        <View style={[styles.menuSection, { borderTopColor: colors.border }]}>
          <Text style={[styles.menuTitle, { color: colors.textSecondary }]}>เมนูอาหาร</Text>
          {menu.map(item => (
            <View key={item.id} style={styles.menuItem}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.menuName, { color: colors.text }]}>{item.name}</Text>
                {item.description && <Text style={[styles.menuDesc, { color: colors.textSecondary }]}>{item.description}</Text>}
                <Text style={[styles.menuPrice, { color: colors.primary }]}>฿{item.price}</Text>
              </View>
              <TouchableOpacity
                style={[styles.addBtn, { backgroundColor: colors.primary }]}
                onPress={() => {
                  addItem({ menuItemId: item.id, name: item.name, price: item.price, quantity: 1 }, restaurant.id, restaurant.restaurantName);
                }}
              >
                <Feather name="plus" size={18} color="#000" />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1 },
  headerTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  logo: { fontSize: 22, fontFamily: "Inter_700Bold" },
  cartBtn: { flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8 },
  cartCount: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#000" },
  searchBar: { flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 10 },
  searchInput: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular" },
  list: { padding: 16, gap: 12 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  empty: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 16, fontFamily: "Inter_400Regular" },
  card: { borderRadius: 16, borderWidth: 1, overflow: "hidden" },
  cardHeader: { flexDirection: "row", alignItems: "center", gap: 12, padding: 16 },
  restIcon: { width: 52, height: 52, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  restName: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  restAddr: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  row: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4 },
  rating: { fontSize: 12, fontFamily: "Inter_400Regular" },
  menuSection: { borderTopWidth: 1, padding: 16, gap: 12 },
  menuTitle: { fontSize: 13, fontFamily: "Inter_500Medium", marginBottom: 4 },
  menuItem: { flexDirection: "row", alignItems: "center", gap: 12 },
  menuName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  menuDesc: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  menuPrice: { fontSize: 14, fontFamily: "Inter_700Bold", marginTop: 4 },
  addBtn: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
});
