import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import BookCover from "../components/BookCover";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import { Badge, Btn, Empty, Page, cardStyle } from "../ui";
import { confirmDialog, notify } from "../utils/dialogs";
import { colors } from "../theme";

// The seller's own books: add, edit, delete
export default function SellerBooksScreen({ navigation }) {
  const { user, token, logout } = useAuth();
  const [books, setBooks] = useState(null);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setError("");
    try {
      setBooks(await api(`/products?seller=${user.id}`));
    } catch (err) {
      setError(err.message);
    } finally {
      setRefreshing(false);
    }
  }, [user.id]);

  useEffect(() => navigation.addListener("focus", load), [navigation, load]);
  useEffect(() => { load(); }, [load]);

  async function remove(b) {
    if (!(await confirmDialog(`Delete "${b.name}"?`, "This cannot be undone.", "Delete"))) return;
    try {
      await api(`/products/${b._id}`, { method: "DELETE", token });
      setBooks((l) => l.filter((x) => x._id !== b._id));
    } catch (err) {
      if (err.status === 401) { notify("Session expired", "Please login again."); logout(); }
      else notify("Could not delete", err.message);
    }
  }

  const stock = (books || []).reduce((n, b) => n + b.stock, 0);

  return (
    <Page label={`${books ? books.length : 0} books · ${stock} in stock`} title="My books">
      <View style={{ paddingHorizontal: 16, paddingBottom: 6 }}>
        <Btn title="＋  Add a book" onPress={() => navigation.navigate("BookForm")} />
      </View>
      {books === null && !error ? (
        <View style={{ padding: 40 }}><ActivityIndicator color={colors.green} /></View>
      ) : (
        <FlatList
          data={books || []} keyExtractor={(b) => b._id}
          contentContainerStyle={{ padding: 16, gap: 10 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}
          ListHeaderComponent={error ? <Text style={{ color: colors.red, textAlign: "center" }}>{error}</Text> : null}
          ListEmptyComponent={<Empty icon="📚" text="You have no books yet. Add your first one!" />}
          renderItem={({ item }) => (
            <View style={[cardStyle, s.row]}>
              <BookCover book={item} size="thumb" style={s.thumb} />
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={s.name} numberOfLines={2}>{item.name}</Text>
                <Text style={s.meta}>{item.category} · {item.price} DA</Text>
                {item.stock === 0 ? <Badge text="Out of stock" tone="red" /> : item.stock <= 5 ? <Badge text={`Low stock: ${item.stock}`} /> : <Badge text={`${item.stock} in stock`} tone="green" />}
              </View>
              <View style={{ gap: 8 }}>
                <Pressable style={s.act} onPress={() => navigation.navigate("BookForm", { book: item })}><Text>✏️</Text></Pressable>
                <Pressable style={[s.act, { backgroundColor: colors.redSoft }]} onPress={() => remove(item)}><Text>🗑️</Text></Pressable>
              </View>
            </View>
          )}
        />
      )}
    </Page>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  thumb: { width: 56, height: 76, borderRadius: 8, overflow: "hidden" },
  name: { fontWeight: "700", fontSize: 15, color: colors.ink },
  meta: { color: colors.grey, fontSize: 13 },
  act: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.soft, alignItems: "center", justifyContent: "center" },
});
