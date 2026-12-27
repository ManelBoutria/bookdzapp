import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import ProductCard from "../components/ProductCard";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import { Btn, Chip, Empty, Page } from "../ui";
import { colors, categories } from "../theme";

const sorts = [
  { key: "new", label: "Newest" },
  { key: "low", label: "Price ↑" },
  { key: "high", label: "Price ↓" },
];

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [slow, setSlow] = useState(false);
  const [error, setError] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("new");
  const [search, setSearch] = useState("");

  const loadBooks = useCallback(async (isRefresh = false) => {
    setError("");
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      setBooks(await api("/products"));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { loadBooks(); }, [loadBooks]);
  // reload when coming back to this tab (a seller may have added books)
  useEffect(() => navigation.addListener("focus", () => { if (!loading) loadBooks(true); }), [navigation, loading, loadBooks]);

  useEffect(() => {
    if (!loading) { setSlow(false); return; }
    const t = setTimeout(() => setSlow(true), 5000);
    return () => clearTimeout(t);
  }, [loading]);

  const visible = books
    .filter((b) => (category === "All" || b.category === category) && b.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => (sort === "low" ? a.price - b.price : sort === "high" ? b.price - a.price : 0));

  return (
    <Page label={`Hello, ${user.name.split(" ")[0]}`} title="Discover books">
      {loading ? (
        <View style={s.center}>
          <ActivityIndicator size="large" color={colors.green} />
          <Text style={s.info}>Loading books...</Text>
          {slow && <Text style={s.hint}>The server is waking up. This can take up to a minute the first time.</Text>}
        </View>
      ) : error ? (
        <View style={s.center}>
          <Text style={s.error}>{error}</Text>
          <Btn title="Try again" onPress={() => loadBooks()} style={{ paddingHorizontal: 30 }} />
        </View>
      ) : (
        <FlatList
          data={visible}
          keyExtractor={(b) => b._id}
          numColumns={2}
          contentContainerStyle={{ padding: 10, paddingBottom: 30 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadBooks(true)} />}
          ListHeaderComponent={
            <View style={{ gap: 10, marginBottom: 6, paddingHorizontal: 6 }}>
              <TextInput style={s.search} placeholder="🔍  Search a book..." placeholderTextColor="#9aa59f" value={search} onChangeText={setSearch} />
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {["All", ...categories].map((c) => (
                  <Chip key={c} label={c} active={c === category} onPress={() => setCategory(c)} />
                ))}
              </ScrollView>
              <View style={s.sortRow}>
                <Text style={s.count}>{visible.length} books</Text>
                <View style={{ flexDirection: "row", gap: 14 }}>
                  {sorts.map((x) => (
                    <Pressable key={x.key} onPress={() => setSort(x.key)}>
                      <Text style={[s.sortItem, x.key === sort && { color: colors.green }]}>{x.label}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            </View>
          }
          ListEmptyComponent={<Empty icon="📭" text="No books found." />}
          renderItem={({ item }) => (
            <ProductCard book={item} onPress={() => navigation.navigate("Details", { id: item._id, name: item.name })} />
          )}
        />
      )}
    </Page>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 12 },
  info: { textAlign: "center", color: colors.grey },
  hint: { textAlign: "center", color: colors.grey, fontSize: 13 },
  error: { textAlign: "center", color: colors.red, fontSize: 16 },
  search: { backgroundColor: colors.white, borderRadius: 14, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 16, paddingVertical: 11, fontSize: 16, color: colors.ink },
  sortRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  count: { color: colors.grey, fontSize: 13 },
  sortItem: { color: colors.grey, fontWeight: "700", fontSize: 13 },
});
