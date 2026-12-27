import { Pressable, StyleSheet, Text, View } from "react-native";
import BookCover from "./BookCover";
import { useFavorites } from "../context/FavoritesContext";
import { colors } from "../theme";

export default function ProductCard({ book, onPress }) {
  const { isFavorite, toggle } = useFavorites();
  const fav = isFavorite(book._id);
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View>
        <BookCover book={book} style={styles.cover} />
        <Pressable style={styles.heart} onPress={() => toggle(book)} hitSlop={8}>
          <Text style={[styles.heartText, fav && { color: colors.red }]}>{fav ? "♥" : "♡"}</Text>
        </Pressable>
        {book.stock === 0 && (
          <View style={styles.soldOut}><Text style={styles.soldOutText}>Out of stock</Text></View>
        )}
      </View>
      <View style={styles.body}>
        <Text style={styles.category}>{book.category}</Text>
        <Text style={styles.name} numberOfLines={2}>{book.name}</Text>
        <Text style={styles.seller} numberOfLines={1}>{book.sellerName || "BookDZ"}</Text>
        <Text style={styles.price}>{book.price} DA</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flex: 0.5, backgroundColor: colors.white, borderRadius: 18, overflow: "hidden", margin: 6, borderWidth: 1, borderColor: colors.line },
  cover: { width: "100%", height: 180 },
  heart: { position: "absolute", top: 8, right: 8, backgroundColor: "rgba(255,255,255,0.92)", width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  heartText: { fontSize: 20, color: colors.green, marginTop: -2 },
  soldOut: { position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: "rgba(0,0,0,0.6)", padding: 4 },
  soldOutText: { color: colors.white, textAlign: "center", fontSize: 12, fontWeight: "700" },
  body: { padding: 10, gap: 2 },
  category: { fontSize: 10, color: colors.grey, textTransform: "uppercase", letterSpacing: 1.2, fontWeight: "700" },
  name: { fontSize: 15, fontWeight: "700", color: colors.ink, minHeight: 38 },
  seller: { fontSize: 12, color: colors.grey },
  price: { fontSize: 16, fontWeight: "800", color: colors.green, marginTop: 2 },
});
