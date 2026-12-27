import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../context/AuthContext";
import { Badge, Btn, Field, Page, cardStyle } from "../ui";
import { notify } from "../utils/dialogs";
import { colors } from "../theme";

export default function ProfileScreen() {
  const { user, updateProfile, logout } = useAuth();
  const seller = user.role === "admin";
  const [f, setF] = useState({ name: user.name, phone: user.phone || "", address: user.address || "", shopName: user.shopName || "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const set = (k) => (v) => setF({ ...f, [k]: v });

  async function save() {
    setError("");
    if (!f.name.trim()) { setError("Name cannot be empty."); return; }
    setSaving(true);
    try {
      await updateProfile(seller ? f : { name: f.name, phone: f.phone, address: f.address });
      notify("Saved ✅", "Your profile was updated.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Page label={seller ? "Seller account" : "Buyer account"} title="Profile">
      <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <View style={[cardStyle, s.head]}>
          <View style={s.avatar}><Text style={s.initial}>{user.name.charAt(0).toUpperCase()}</Text></View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={s.name}>{user.name}</Text>
            <Text style={s.email}>{user.email}</Text>
            <Badge text={seller ? "Seller" : "Buyer"} tone={seller ? "gold" : "green"} />
          </View>
        </View>

        <View style={[cardStyle, { gap: 12 }]}>
          <Field label="Full name" value={f.name} onChangeText={set("name")} />
          {seller && <Field label="Shop name" value={f.shopName} onChangeText={set("shopName")} placeholder="Shown to buyers on your books" />}
          <Field label="Phone" value={f.phone} onChangeText={set("phone")} keyboardType="phone-pad" placeholder="0555 12 34 56" />
          <Field label="Address / city" value={f.address} onChangeText={set("address")} placeholder="Algiers" />
          {error !== "" && <Text style={{ color: colors.red, textAlign: "center" }}>{error}</Text>}
          <Btn title="Save my profile" onPress={save} loading={saving} />
        </View>

        <Btn variant="danger" title="Log out" onPress={logout} />
      </ScrollView>
    </Page>
  );
}

const s = StyleSheet.create({
  head: { flexDirection: "row", alignItems: "center", gap: 14 },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: colors.green, alignItems: "center", justifyContent: "center" },
  initial: { color: colors.gold, fontSize: 28, fontWeight: "800" },
  name: { fontSize: 20, fontWeight: "800", color: colors.ink },
  email: { color: colors.grey },
});
