import { useState } from "react";
import { ScrollView, StyleSheet, Text, View, Pressable } from "react-native";
import BookCover from "../components/BookCover";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { Btn, Empty, Field, Label, Page, cardStyle } from "../ui";
import { confirmDialog, notify } from "../utils/dialogs";
import { colors } from "../theme";

export default function CartScreen({ navigation }) {
  const { items, total, dispatch } = useCart();
  const { user, token, logout } = useAuth();
  const [phone, setPhone] = useState(user.phone || "");
  const [note, setNote] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function send() {
    setError("");
    if (!phone.trim()) {
      setError("Add your phone number so the seller can reach you.");
      return;
    }
    const ok = await confirmDialog("Send your order?", `${items.length} book(s) · ${total} DA\nThe seller will contact you.`, "Send");
    if (!ok) return;
    setSending(true);
    try {
      await api("/orders", {
        method: "POST", token,
        body: { phone: phone.trim(), note: note.trim(), items: items.map((i) => ({ productId: i._id, qty: i.quantity })) },
      });
      dispatch({ type: "clear" });
      setNote("");
      notify("Order sent ✅", "The seller received your request and will contact you.");
      navigation.navigate("Orders");
    } catch (err) {
      if (err.status === 401) { logout(); return; }
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <Page label={`${items.length} item(s)`} title="Your cart">
      {items.length === 0 ? (
        <Empty icon="🛒" text="Your cart is empty. Find a book you like!" />
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          {items.map((i) => (
            <View key={i._id} style={[cardStyle, s.row]}>
              <BookCover book={i} size="thumb" style={s.thumb} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={s.name} numberOfLines={2}>{i.name}</Text>
                <Text style={s.seller}>{i.sellerName || "BookDZ"}</Text>
                <Text style={s.price}>{i.price * i.quantity} DA</Text>
              </View>
              <View style={s.qty}>
                <Pressable style={s.qBtn} onPress={() => dispatch({ type: "decrease", id: i._id })}><Text style={s.qText}>−</Text></Pressable>
                <Text style={s.qNum}>{i.quantity}</Text>
                <Pressable style={s.qBtn} onPress={() => i.quantity < i.stock && dispatch({ type: "increase", id: i._id })}><Text style={s.qText}>+</Text></Pressable>
              </View>
            </View>
          ))}

          <View style={[cardStyle, { gap: 12 }]}>
            <Label>Your request</Label>
            <Field label="Phone *" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="0555 12 34 56" />
            <Field label="Note for the seller (optional)" value={note} onChangeText={setNote} multiline placeholder="Delivery city, questions..." />
            <View style={s.totalRow}>
              <Text style={s.totalLabel}>Total</Text>
              <Text style={s.total}>{total} DA</Text>
            </View>
            {error !== "" && <Text style={{ color: colors.red, textAlign: "center" }}>{error}</Text>}
            <Btn title="Send my order" onPress={send} loading={sending} />
            <Text style={s.small}>You pay the seller directly. Books from different sellers become separate orders.</Text>
          </View>
          <Btn variant="danger" title="Clear the cart" onPress={() => dispatch({ type: "clear" })} />
        </ScrollView>
      )}
    </Page>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  thumb: { width: 54, height: 74, borderRadius: 8, overflow: "hidden" },
  name: { fontWeight: "700", fontSize: 15, color: colors.ink },
  seller: { color: colors.grey, fontSize: 12 },
  price: { color: colors.green, fontWeight: "800", fontSize: 15 },
  qty: { alignItems: "center", gap: 4 },
  qBtn: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.soft, alignItems: "center", justifyContent: "center" },
  qText: { fontSize: 18, color: colors.green, fontWeight: "700", marginTop: -2 },
  qNum: { fontWeight: "700" },
  totalRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  totalLabel: { fontSize: 16, color: colors.grey },
  total: { fontSize: 24, fontWeight: "800", color: colors.green },
  small: { color: colors.grey, fontSize: 12, textAlign: "center" },
});
