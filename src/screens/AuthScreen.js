import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../context/AuthContext";
import { Btn, Field, Label } from "../ui";
import { notify } from "../utils/dialogs";
import { googleConfigured, useGoogle } from "../utils/google";
import { colors } from "../theme";

// Login / Register for a buyer or a seller (role comes from the welcome page)
export default function AuthScreen({ route, navigation }) {
  const role = route.params?.role || "buyer";
  const seller = role === "seller";
  const { login, register, googleLogin } = useAuth();
  const google = useGoogle();
  const [isRegister, setIsRegister] = useState(false);
  const [f, setF] = useState({ name: "", shopName: "", phone: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [gLoading, setGLoading] = useState(false);
  const set = (k) => (v) => setF({ ...f, [k]: v });

  async function submit() {
    setError("");
    if (!f.email || !f.password || (isRegister && (!f.name || !f.phone))) {
      setError("Please fill in all the required fields.");
      return;
    }
    setLoading(true);
    try {
      if (isRegister) {
        await register(
          { name: f.name.trim(), phone: f.phone.trim(), shopName: f.shopName.trim(), email: f.email.trim(), password: f.password },
          role
        );
      } else {
        await login(f.email.trim(), f.password, role);
      }
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  async function withGoogle() {
    setError("");
    if (!googleConfigured) {
      notify("Google sign-in is not set up yet", "Paste your Auth0 Client ID in src/config.js (see the README).");
      return;
    }
    setGLoading(true);
    try {
      const accessToken = await google.signIn();
      if (accessToken) await googleLogin(accessToken, role);
      else setGLoading(false);
    } catch (err) {
      setError(err.message);
      setGLoading(false);
    }
  }

  return (
    <SafeAreaView style={s.page}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
          <Pressable onPress={() => navigation.goBack()} hitSlop={10}>
            <Text style={s.back}>‹ Back</Text>
          </Pressable>
          <Label>{seller ? "Seller account" : "Buyer account"}</Label>
          <Text style={s.title}>{isRegister ? "Create your account" : "Welcome back"}</Text>

          <Btn
            title="Continue with Google" variant="soft" onPress={withGoogle} loading={gLoading}
          />
          <View style={s.orRow}><View style={s.line} /><Text style={s.or}>or with email</Text><View style={s.line} /></View>

          {isRegister && <Field label="Full name *" value={f.name} onChangeText={set("name")} placeholder="Sara Benali" />}
          {isRegister && seller && (
            <Field label="Shop name (optional)" value={f.shopName} onChangeText={set("shopName")} placeholder="Sara's Books" />
          )}
          {isRegister && (
            <Field label="Phone *" value={f.phone} onChangeText={set("phone")} placeholder="0555 12 34 56" keyboardType="phone-pad" />
          )}
          <Field label="Email *" value={f.email} onChangeText={set("email")} placeholder="you@email.com" autoCapitalize="none" keyboardType="email-address" />
          <Field label="Password *" value={f.password} onChangeText={set("password")} placeholder="At least 6 characters" secureTextEntry />

          {error !== "" && <Text style={s.error}>{error}</Text>}

          <Btn title={isRegister ? "Create account" : "Login"} onPress={submit} loading={loading} />
          <Pressable onPress={() => { setIsRegister(!isRegister); setError(""); }}>
            <Text style={s.switch}>{isRegister ? "Already have an account? Login" : "New here? Create an account"}</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 22, gap: 14 },
  back: { color: colors.green, fontSize: 17, fontWeight: "600", marginBottom: 8 },
  title: { fontSize: 30, fontWeight: "800", color: colors.ink, marginBottom: 6 },
  orRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  line: { flex: 1, height: 1, backgroundColor: colors.line },
  or: { color: colors.grey, fontSize: 12 },
  error: { color: colors.red, textAlign: "center" },
  switch: { textAlign: "center", color: colors.green, fontWeight: "700", marginTop: 4 },
});
