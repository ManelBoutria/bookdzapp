import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, FlatList, RefreshControl, ScrollView, Text, View } from "react-native";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import { Btn, Chip, Empty, Page } from "../ui";
import { confirmDialog } from "../utils/dialogs";
import OrderCard from "./OrderCard";
import { colors } from "../theme";

const filters = [
  { key: "all", label: "All" },
  { key: "new", label: "New" },
  { key: "processed", label: "Processed" },
];

// "Orders received": the seller sees who wants to buy their books
export default function SellerOrdersScreen({ navigation }) {
  const { token, logout } = useAuth();
  const [orders, setOrders] = useState(null);
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setError("");
    try {
      setOrders(await api("/orders", { token }));
    } catch (err) {
      if (err.status === 401) logout();
      else setError(err.message);
    } finally {
      setRefreshing(false);
    }
  }, [token]);

  useEffect(() => navigation.addListener("focus", load), [navigation, load]);
  useEffect(() => { load(); }, [load]);

  async function setStatus(o, status) {
    try {
      const updated = await api(`/orders/${o._id}`, { method: "PATCH", body: { status }, token });
      setOrders((list) => list.map((x) => (x._id === o._id ? updated : x)));
    } catch (err) { setError(err.message); }
  }

  async function remove(o) {
    if (!(await confirmDialog("Delete this order?", "This cannot be undone.", "Delete"))) return;
    try {
      await api(`/orders/${o._id}`, { method: "DELETE", token });
      setOrders((list) => list.filter((x) => x._id !== o._id));
    } catch (err) { setError(err.message); }
  }

  const list = (orders || []).filter((o) => filter === "all" || o.status === filter);
  const newCount = (orders || []).filter((o) => o.status === "new").length;

  return (
    <Page label={newCount ? `${newCount} new request(s)` : "Buyer requests"} title="Orders received">
      <View style={{ paddingHorizontal: 16, paddingVertical: 6 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {filters.map((f) => (
            <Chip key={f.key} label={f.label} active={filter === f.key} onPress={() => setFilter(f.key)} />
          ))}
        </ScrollView>
      </View>
      {orders === null && !error ? (
        <View style={{ padding: 40 }}><ActivityIndicator color={colors.green} /></View>
      ) : (
        <FlatList
          data={list} keyExtractor={(o) => o._id}
          contentContainerStyle={{ padding: 16, gap: 12 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}
          ListHeaderComponent={error ? <Text style={{ color: colors.red, textAlign: "center" }}>{error}</Text> : null}
          ListEmptyComponent={<Empty icon="📭" text="No requests here yet. When a buyer orders one of your books, it shows up here." />}
          renderItem={({ item }) => (
            <OrderCard order={item} seller>
              <View style={{ flexDirection: "row", gap: 8 }}>
                <Btn
                  style={{ flex: 1, paddingVertical: 10 }} variant={item.status === "new" ? "primary" : "soft"}
                  title={item.status === "new" ? "Mark as processed" : "Back to new"}
                  onPress={() => setStatus(item, item.status === "new" ? "processed" : "new")}
                />
                <Btn style={{ paddingVertical: 10, paddingHorizontal: 18 }} variant="danger" title="Delete" onPress={() => remove(item)} />
              </View>
            </OrderCard>
          )}
        />
      )}
    </Page>
  );
}
