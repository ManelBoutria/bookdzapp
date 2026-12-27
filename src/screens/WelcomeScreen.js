import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "../theme";

export default function WelcomeScreen({ navigation }) {
  return (
    <SafeAreaView style={s.container}>
      <View style={s.top}>
        <Text style={s.logo}>📚</Text>
        <Text style={s.brand}>BookDZ</Text>
        <Text style={s.slogan}>Every book has a reader.{"\n"}Buy and sell books in Algeria.</Text>
      </View>
      <View style={s.bottom}>
        <Text style={s.ask}>CONTINUE AS</Text>
        <Pressable style={[s.card, { backgroundColor: colors.gold }]} onPress={() => navigation.navigate("Auth", { role: "buyer" })}>
          <Text style={s.emoji}>🛍️</Text>
          <View style={{ flex: 1 }}>
            <Text style={[s.cardTitle, { color: colors.green }]}>I'm a Buyer</Text>
            <Text style={[s.cardText, { color: colors.green }]}>Find books and send your order</Text>
          </View>
          <Text style={[s.arrow, { color: colors.green }]}>›</Text>
        </Pressable>
        <Pressable style={[s.card, s.cardDark]} onPress={() => navigation.navigate("Auth", { role: "seller" })}>
          <Text style={s.emoji}>🏪</Text>
          <View style={{ flex: 1 }}>
            <Text style={[s.cardTitle, { color: colors.white }]}>I'm a Seller</Text>
            <Text style={[s.cardText, { color: colors.white }]}>Sell your books and get orders</Text>
          </View>
          <Text style={[s.arrow, { color: colors.white }]}>›</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.green, justifyContent: "space-between" },
  top: { alignItems: "center", paddingTop: 60, paddingHorizontal: 30 },
  logo: { fontSize: 64 },
  brand: { fontSize: 44, fontWeight: "800", color: colors.gold, marginTop: 6 },
  slogan: { color: colors.cream, fontSize: 17, textAlign: "center", marginTop: 12, lineHeight: 25 },
  bottom: { padding: 22, gap: 12, paddingBottom: 30 },
  ask: { color: colors.cream, opacity: 0.7, fontSize: 11, letterSpacing: 2, fontWeight: "700", marginBottom: 2 },
  card: { flexDirection: "row", alignItems: "center", gap: 14, borderRadius: 20, padding: 18 },
  cardDark: { backgroundColor: "rgba(255,255,255,0.12)", borderWidth: 1, borderColor: "rgba(255,255,255,0.3)" },
  emoji: { fontSize: 32 },
  cardTitle: { fontSize: 19, fontWeight: "800" },
  cardText: { fontSize: 13, opacity: 0.85, marginTop: 2 },
  arrow: { fontSize: 32 },
});
