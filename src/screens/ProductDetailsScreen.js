import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import BookCover from "../components/BookCover";
import { api } from "../api";
import { useCart } from "../context/CartContext";
import { useFavorites } from "../context/FavoritesContext";
import { Badge, Btn } from "../ui";
import { colors } from "../theme";

export default function ProductDetailsScreen({ route, navigation }) {
  const { id } = route.params;
  const { dispatch, items } = useCart();
  const { isFavorite, toggle } = useFavorites();
  const [book, setBook] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api(`/products/${id}`).then(setBook).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <View style={s.center}><Text style={{ color: colors.red }}>{error}</Text></View>;
  if (!book) return <View style={s.center}><ActivityIndicator size="large" color={colors.green} /></View>;

  const inCart = items.find((i) => i._id === book._id);
  const fav = isFavorite(book._id);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: 18, gap: 14, paddingBottom: 30 }}>
        <BookCover book={book} size="large" style={s.cover} />
        <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
          <Badge text={book.category} tone="green" />
          {book.stock === 0 ? <Badge text="Out of stock" tone="red" /> : book.stock <= 5 ? <Badge text={`Only ${book.stock} left`} /> : <Badge text="In stock" tone="green" />}
          <Pressable onPress={() => toggle(book)} style={{ marginLeft: "auto" }} hitSlop={10}>
            <Text style={{ fontSize: 28, color: fav ? colors.red : colors.green }}>{fav ? "♥" : "♡"}</Text>
          </Pressable>
        </View>
        <Text style={s.name}>{book.name}</Text>
        <Text style={s.seller}>Sold by {book.sellerName || "BookDZ"}</Text>
        <Text style={s.price}>{book.price} DA</Text>
        <Text style={s.desc}>{book.description || "No description yet."}</Text>
      </ScrollView>
      <View style={s.bar}>
        <Btn
          title={book.stock === 0 ? "Out of stock" : inCart ? `Add one more (${inCart.quantity} in cart)` : "Add to cart"}
          disabled={book.stock === 0}
          onPress={() => dispatch({ type: "add", book })}
        />
        {inCart && (
          <Btn variant="soft" title="Open the cart" onPress={() => navigation.navigate("BuyerTabs", { screen: "Cart" })} />
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg },
  cover: { width: "100%", height: 340, borderRadius: 20, overflow: "hidden" },
  name: { fontSize: 28, fontWeight: "800", color: colors.ink },
  seller: { color: colors.grey, fontSize: 14, marginTop: -8 },
  price: { fontSize: 26, fontWeight: "800", color: colors.green },
  desc: { fontSize: 16, color: colors.ink, lineHeight: 24 },
  bar: { padding: 16, gap: 10, backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.line },
});
