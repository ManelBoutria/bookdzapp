import { FlatList } from "react-native";
import ProductCard from "../components/ProductCard";
import { useFavorites } from "../context/FavoritesContext";
import { Empty, Page } from "../ui";

export default function FavoritesScreen({ navigation }) {
  const { items } = useFavorites();
  return (
    <Page label="Saved for later" title="Favorites">
      <FlatList
        data={items} keyExtractor={(b) => b._id} numColumns={2}
        contentContainerStyle={{ padding: 10 }}
        ListEmptyComponent={<Empty icon="♡" text="Tap the heart on a book to save it here." />}
        renderItem={({ item }) => (
          <ProductCard book={item} onPress={() => navigation.navigate("Details", { id: item._id, name: item.name })} />
        )}
      />
    </Page>
  );
}
