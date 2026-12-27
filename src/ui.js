import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "./theme";

// A tab page: small uppercase label + big title, like a native app
export function Page({ label, title, right, children }) {
  return (
    <SafeAreaView style={s.page} edges={["top"]}>
      <View style={s.pageHead}>
        <View style={{ flex: 1 }}>
          {label ? <Text style={s.label}>{label}</Text> : null}
          <Text style={s.title}>{title}</Text>
        </View>
        {right}
      </View>
      {children}
    </SafeAreaView>
  );
}

export function Label({ children, style }) {
  return <Text style={[s.label, style]}>{children}</Text>;
}

export function Btn({ title, onPress, variant = "primary", loading, disabled, style }) {
  const bg = variant === "primary" ? colors.green : variant === "danger" ? colors.redSoft : variant === "gold" ? colors.gold : colors.soft;
  const fg = variant === "primary" ? colors.white : variant === "danger" ? colors.red : colors.green;
  return (
    <Pressable
      onPress={onPress} disabled={disabled || loading}
      style={[s.btn, { backgroundColor: bg }, (disabled || loading) && { opacity: 0.55 }, style]}
    >
      {loading ? <ActivityIndicator color={fg} /> : <Text style={[s.btnText, { color: fg }]}>{title}</Text>}
    </Pressable>
  );
}

export function Field({ label, style, ...props }) {
  return (
    <View style={{ gap: 6 }}>
      {label ? <Text style={s.fieldLabel}>{label}</Text> : null}
      <TextInput placeholderTextColor="#9aa59f" style={[s.input, props.multiline && { height: 90, textAlignVertical: "top" }, style]} {...props} />
    </View>
  );
}

export function Chip({ label, active, onPress }) {
  return (
    <Pressable onPress={onPress} style={[s.chip, active && s.chipActive]}>
      <Text style={[s.chipText, active && { color: colors.white }]}>{label}</Text>
    </Pressable>
  );
}

export function Badge({ text, tone = "gold" }) {
  const map = {
    gold: [colors.goldSoft, colors.goldText],
    green: [colors.soft, colors.green],
    red: [colors.redSoft, colors.red],
  };
  const [bg, fg] = map[tone];
  return (
    <View style={{ backgroundColor: bg, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4, alignSelf: "flex-start" }}>
      <Text style={{ color: fg, fontSize: 12, fontWeight: "700" }}>{text}</Text>
    </View>
  );
}

export const cardStyle = {
  backgroundColor: colors.white, borderRadius: 18, padding: 14,
  borderWidth: 1, borderColor: colors.line,
};

export function Empty({ icon, text }) {
  return (
    <View style={{ alignItems: "center", padding: 40, gap: 8 }}>
      <Text style={{ fontSize: 44 }}>{icon}</Text>
      <Text style={{ color: colors.grey, textAlign: "center" }}>{text}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bg },
  pageHead: { flexDirection: "row", alignItems: "flex-end", paddingHorizontal: 20, paddingTop: 10, paddingBottom: 8 },
  label: { fontSize: 11, fontWeight: "700", letterSpacing: 1.5, color: colors.grey, textTransform: "uppercase" },
  title: { fontSize: 30, fontWeight: "800", color: colors.ink, marginTop: 2 },
  btn: { borderRadius: 14, paddingVertical: 14, alignItems: "center", justifyContent: "center" },
  btnText: { fontWeight: "700", fontSize: 16 },
  fieldLabel: { fontSize: 13, fontWeight: "600", color: colors.ink },
  input: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, color: colors.ink },
  chip: { borderRadius: 999, paddingHorizontal: 16, paddingVertical: 8, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, marginRight: 8 },
  chipActive: { backgroundColor: colors.green, borderColor: colors.green },
  chipText: { color: colors.ink, fontWeight: "600" },
});
