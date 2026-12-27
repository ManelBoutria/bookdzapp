import { useEffect, useState } from "react";
import { Image, Platform, Text, View } from "react-native";
import { coverUrl } from "../utils/covers";

const palettes = {
  Novels: { bg: "#7a2e2e", accent: "#f2d9a0", emoji: "📕" },
  Tech: { bg: "#1f3b63", accent: "#bcd6ff", emoji: "💻" },
  Kids: { bg: "#c98a1a", accent: "#fff3c4", emoji: "🧸" },
  "Self-help": { bg: "#2f6b4f", accent: "#d6f5e3", emoji: "🌱" },
};
const serif = Platform.select({ ios: "Georgia", android: "serif", default: "serif" });

// size: "card" (list), "large" (details) or "thumb" (small)
// Shows the real cover; if it is missing, draws a designed book cover
export default function BookCover({ book, style, size = "card" }) {
  const uri = coverUrl(book);
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [uri]);

  if (uri && !failed) {
    return <Image source={{ uri }} style={style} resizeMode="cover" onError={() => setFailed(true)} />;
  }

  const pal = palettes[book.category] || { bg: "#444444", accent: "#eeeeee", emoji: "📚" };
  const big = size === "large";
  const thumb = size === "thumb";

  return (
    <View style={[style, { backgroundColor: pal.bg, padding: big ? 14 : thumb ? 3 : 8 }]}>
      <View
        style={{
          flex: 1, borderWidth: big ? 2 : 1, borderColor: pal.accent, borderRadius: 4,
          alignItems: "center", justifyContent: thumb ? "center" : "space-between",
          padding: big ? 14 : thumb ? 0 : 6,
        }}
      >
        <Text style={{ fontSize: big ? 40 : thumb ? 18 : 22 }}>{pal.emoji}</Text>
        {!thumb && (
          <Text
            numberOfLines={big ? 5 : 3}
            style={{ color: pal.accent, fontFamily: serif, fontWeight: "700", textAlign: "center", fontSize: big ? 26 : 14 }}
          >
            {book.name}
          </Text>
        )}
        {!thumb && (
          <Text style={{ color: pal.accent, opacity: 0.8, fontSize: big ? 12 : 8, letterSpacing: 3 }}>BOOKDZ</Text>
        )}
      </View>
    </View>
  );
}
