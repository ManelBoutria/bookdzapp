import { useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import { Btn, Chip, Field, Label } from "../ui";
import { notify } from "../utils/dialogs";
import { colors, categories } from "../theme";

// Add a new book (POST) or edit one of YOUR books (PUT)
export default function BookFormScreen({ route, navigation }) {
  const editing = route.params?.book;
  const { token, logout } = useAuth();
  const own = editing?.imageUrl && !editing.imageUrl.includes("placehold.co") ? editing.imageUrl : "";
  const [form, setForm] = useState({
    name: editing?.name || "",
    description: editing?.description || "",
    price: editing ? String(editing.price) : "",
    category: editing?.category || "Novels",
    stock: editing ? String(editing.stock) : "",
  });
  // image: either a link typed by the seller, or a photo from the gallery (data:image/...)
  const [photo, setPhoto] = useState(own.startsWith("data:") ? own : "");
  const [link, setLink] = useState(own.startsWith("http") ? own : "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const set = (k) => (v) => setForm({ ...form, [k]: v });

  const preview = photo || (link.startsWith("http") ? link : "");

  async function pickPhoto() {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"], allowsEditing: true, aspect: [3, 4], quality: 0.4, base64: true,
      });
      if (res.canceled) return;
      const a = res.assets[0];
      if (!a.base64) throw new Error("Could not read this photo.");
      setPhoto(`data:image/jpeg;base64,${a.base64}`);
      setLink("");
    } catch (err) {
      notify("Photo problem", err.message || "Please allow access to your photos.");
    }
  }

  async function save() {
    setError("");
    if (!form.name.trim() || form.price === "") {
      setError("Title and price are required.");
      return;
    }
    const body = {
      ...form,
      name: form.name.trim(),
      price: Number(form.price),
      stock: Number(form.stock || 0),
      imageUrl: photo || link.trim(),
    };
    setLoading(true);
    try {
      if (editing) await api(`/products/${editing._id}`, { method: "PUT", body, token });
      else await api("/products", { method: "POST", body, token });
      navigation.goBack();
    } catch (err) {
      if (err.status === 401) { notify("Session expired", "Please login again."); logout(); return; }
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: 18, gap: 14 }} keyboardShouldPersistTaps="handled">
      <Label>Cover</Label>
      <View style={s.photoRow}>
        <View style={s.preview}>
          {preview ? <Image source={{ uri: preview }} style={{ width: "100%", height: "100%" }} resizeMode="cover" /> : <Text style={{ fontSize: 34 }}>📷</Text>}
        </View>
        <View style={{ flex: 1, gap: 10 }}>
          <Btn variant="soft" title="Choose from my photos" onPress={pickPhoto} />
          {photo ? <Btn variant="danger" title="Remove photo" onPress={() => setPhoto("")} /> : null}
        </View>
      </View>
      <Field label="…or paste an image link" value={link} onChangeText={(v) => { setLink(v); if (v) setPhoto(""); }} placeholder="https://..." autoCapitalize="none" />

      <Field label="Title *" value={form.name} onChangeText={set("name")} placeholder="Book title" />
      <Field label="Description" value={form.description} onChangeText={set("description")} placeholder="What is the book about?" multiline />
      <View style={{ flexDirection: "row", gap: 12 }}>
        <View style={{ flex: 1 }}><Field label="Price (DA) *" value={form.price} onChangeText={set("price")} placeholder="1500" keyboardType="numeric" /></View>
        <View style={{ flex: 1 }}><Field label="Stock" value={form.stock} onChangeText={set("stock")} placeholder="10" keyboardType="numeric" /></View>
      </View>
      <Label>Category</Label>
      <View style={{ flexDirection: "row", flexWrap: "wrap", rowGap: 8 }}>
        {categories.map((c) => <Chip key={c} label={c} active={c === form.category} onPress={() => set("category")(c)} />)}
      </View>

      {error !== "" && <Text style={{ color: colors.red, textAlign: "center" }}>{error}</Text>}
      <Btn title={editing ? "Save changes" : "Add book"} onPress={save} loading={loading} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  photoRow: { flexDirection: "row", gap: 14, alignItems: "center" },
  preview: { width: 105, height: 140, borderRadius: 12, backgroundColor: colors.soft, alignItems: "center", justifyContent: "center", overflow: "hidden" },
});
