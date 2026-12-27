import { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const FavoritesContext = createContext(null);
const KEY = "bookdz-favorites";

// Favorite books, saved on the phone
export function FavoritesProvider({ children }) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((saved) => saved && setItems(JSON.parse(saved)))
      .catch(() => {});
  }, []);

  function toggle(book) {
    const exists = items.some((b) => b._id === book._id);
    const next = exists ? items.filter((b) => b._id !== book._id) : [...items, book];
    setItems(next);
    AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
  }

  const isFavorite = (id) => items.some((b) => b._id === id);

  return (
    <FavoritesContext.Provider value={{ items, toggle, isFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export const useFavorites = () => useContext(FavoritesContext);
