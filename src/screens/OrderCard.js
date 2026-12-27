import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { Badge, cardStyle } from "../ui";
import { colors } from "../theme";

function when(d) {
  const x = new Date(d);
  return `${x.toLocaleDateString()} ${x.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
}

// One order. seller=true shows the buyer's details, otherwise the seller's name.
export default function OrderCard({ order, seller, children }) {
  return (
    <View style={[cardStyle, { gap: 8 }]}>
      <View style={s.head}>
        <View style={{ flex: 1 }}>
          <Text style={s.who}>{seller ? order.buyerName : `From ${order.sellerName || "BookDZ"}`}</Text>
          <Text style={s.date}>{when(order.createdAt)}</Text>
        </View>
        {order.status === "new" ? <Badge text={seller ? "New" : "Waiting"} /> : <Badge text={seller ? "Processed" : "Seller confirmed"} tone="green" />}
      </View>
      {seller && (
        <View style={{ gap: 2 }}>
          <Text style={s.contact}>✉️ {order.buyerEmail}</Text>
          <Pressable onPress={() => Linking.openURL(`tel:${order.buyerPhone}`)}>
            <Text style={[s.contact, { color: colors.green, fontWeight: "700" }]}>📞 {order.buyerPhone}</Text>
          </Pressable>
        </View>
      )}
      {order.note ? <Text style={s.note}>“{order.note}”</Text> : null}
      <View style={s.items}>
        {order.items.map((i, idx) => (
          <View key={idx} style={s.item}>
            <Text style={s.itemName} numberOfLines={1}>{i.qty} × {i.name}</Text>
            <Text style={s.itemPrice}>{i.price * i.qty} DA</Text>
          </View>
        ))}
      </View>
      <View style={s.item}>
        <Text style={s.totalLabel}>Estimated total</Text>
        <Text style={s.total}>{order.total} DA</Text>
      </View>
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  head: { flexDirection: "row", alignItems: "center", gap: 8 },
  who: { fontSize: 17, fontWeight: "800", color: colors.ink },
  date: { color: colors.grey, fontSize: 12 },
  contact: { color: colors.grey, fontSize: 14 },
  note: { fontStyle: "italic", color: colors.ink, backgroundColor: colors.bg, padding: 10, borderRadius: 10 },
  items: { borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.line, paddingVertical: 8, gap: 4 },
  item: { flexDirection: "row", justifyContent: "space-between", gap: 10 },
  itemName: { flex: 1, color: colors.ink },
  itemPrice: { color: colors.grey },
  totalLabel: { color: colors.grey },
  total: { fontWeight: "800", color: colors.green, fontSize: 17 },
});
