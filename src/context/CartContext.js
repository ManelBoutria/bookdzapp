import { createContext, useContext, useReducer } from "react";

const CartContext = createContext(null);

function reducer(items, action) {
  switch (action.type) {
    case "add": {
      const found = items.find((i) => i._id === action.book._id);
      if (found) {
        return items.map((i) => (i._id === found._id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...items, { ...action.book, quantity: 1 }];
    }
    case "increase":
      return items.map((i) => (i._id === action.id ? { ...i, quantity: i.quantity + 1 } : i));
    case "decrease":
      return items
        .map((i) => (i._id === action.id ? { ...i, quantity: i.quantity - 1 } : i))
        .filter((i) => i.quantity > 0);
    case "remove":
      return items.filter((i) => i._id !== action.id);
    case "clear":
      return [];
    default:
      return items;
  }
}

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(reducer, []);
  const count = items.reduce((sum, i) => sum + i.quantity, 0);
  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, count, total, dispatch }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
