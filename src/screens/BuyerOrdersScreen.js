import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, FlatList, RefreshControl, Text, View } from "react-native";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import { Empty, Page } from "../ui";
import OrderCard from "./OrderCard";
import { colors } from "../theme";

export default function BuyerOrdersScreen({ navigation }) {
  const { token, logout } = useAuth();
  const [orders, setOrders] = useState(null);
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

  return (
    <Page label="Your requests" title="My orders">
      {orders === null && !error ? (
        <View style={{ padding: 40 }}><ActivityIndicator color={colors.green} /></View>
      ) : (
        <FlatList
          data={orders || []} keyExtractor={(o) => o._id}
          contentContainerStyle={{ padding: 16, gap: 12 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}
          ListHeaderComponent={error ? <Text style={{ color: colors.red, textAlign: "center" }}>{error}</Text> : null}
          ListEmptyComponent={<Empty icon="📦" text="No orders yet. Add books to your cart and send an order." />}
          renderItem={({ item }) => <OrderCard order={item} />}
        />
      )}
    </Page>
  );
}
