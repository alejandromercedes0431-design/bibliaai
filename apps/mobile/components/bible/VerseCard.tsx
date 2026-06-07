import { View, Text, TouchableOpacity } from "react-native";
import * as Haptics from "expo-haptics";
import { Colors } from "@/constants/Colors";
import { useFavoritesStore } from "@/store";
import type { BibleVerse } from "@/types";

interface VerseCardProps {
  verse: BibleVerse;
  bookName: string;
  fontFamily?: "serif" | "sans";
  fontSize?: number;
  onLongPress?: (verse: BibleVerse) => void;
  showReference?: boolean;
  highlighted?: boolean;
}

export function VerseCard({
  verse,
  bookName,
  fontFamily = "serif",
  fontSize = 16,
  onLongPress,
  showReference = false,
  highlighted = false,
}: VerseCardProps) {
  const { isFavorite } = useFavoritesStore();
  const fav = isFavorite(verse.id);

  const handleLongPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onLongPress?.(verse);
  };

  return (
    <TouchableOpacity
      onLongPress={handleLongPress}
      activeOpacity={0.75}
      className="flex-row mb-5 gap-3"
      style={
        highlighted
          ? {
              backgroundColor: Colors.brand[500] + "18",
              borderRadius: 10,
              padding: 8,
              marginHorizontal: -8,
            }
          : undefined
      }
    >
      {/* Número de verso */}
      <Text
        style={{
          fontFamily: "Inter_600SemiBold",
          color: fav ? Colors.gold[400] : Colors.brand[400],
          fontSize: 12,
          minWidth: 22,
          marginTop: 4,
        }}
      >
        {verse.verse}
      </Text>

      <View className="flex-1">
        {/* Referencia opcional */}
        {showReference && (
          <Text
            style={{
              fontFamily: "Inter_500Medium",
              color: Colors.brand[400],
              fontSize: 11,
              marginBottom: 4,
            }}
          >
            {bookName} {verse.chapter}:{verse.verse}
          </Text>
        )}

        {/* Texto del verso */}
        <Text
          style={{
            fontFamily:
              fontFamily === "serif"
                ? "PlayfairDisplay_400Regular"
                : "Inter_400Regular",
            color: fav ? Colors.gold[400] : Colors.text.primary,
            fontSize,
            lineHeight: fontSize * 1.75,
          }}
        >
          {verse.text}
        </Text>

        {/* Indicador favorito */}
        {fav && (
          <View className="flex-row items-center gap-1 mt-1">
            <Text style={{ fontSize: 10 }}>🔖</Text>
            <Text
              style={{
                fontFamily: "Inter_400Regular",
                color: Colors.gold[500],
                fontSize: 11,
              }}
            >
              En favoritos
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}
