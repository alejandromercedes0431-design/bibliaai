import { View, Text, TouchableOpacity, FlatList } from "react-native";
import { Colors } from "@/constants/Colors";

interface ChapterGridProps {
  totalChapters: number;
  currentChapter?: number;
  completedChapters?: number[];
  onSelectChapter: (chapter: number) => void;
  columns?: number;
}

export function ChapterGrid({
  totalChapters,
  currentChapter,
  completedChapters = [],
  onSelectChapter,
  columns = 5,
}: ChapterGridProps) {
  const chapters = Array.from({ length: totalChapters }, (_, i) => i + 1);

  const getStyle = (chapter: number) => {
    const isCurrent   = chapter === currentChapter;
    const isCompleted = completedChapters.includes(chapter);

    if (isCurrent) {
      return {
        bg: Colors.brand[500],
        textColor: "#fff",
        borderColor: Colors.brand[300],
        borderWidth: 1,
      };
    }
    if (isCompleted) {
      return {
        bg: Colors.dark[700],
        textColor: Colors.brand[400],
        borderColor: Colors.brand[600],
        borderWidth: 1,
      };
    }
    return {
      bg: Colors.surface.elevated,
      textColor: Colors.text.primary,
      borderColor: "transparent",
      borderWidth: 0,
    };
  };

  return (
    <FlatList
      data={chapters}
      keyExtractor={(item) => String(item)}
      numColumns={columns}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ gap: 10, paddingBottom: 100 }}
      columnWrapperStyle={columns > 1 ? { gap: 10 } : undefined}
      renderItem={({ item }) => {
        const s = getStyle(item);
        return (
          <TouchableOpacity
            onPress={() => onSelectChapter(item)}
            className="flex-1 aspect-square rounded-xl items-center justify-center"
            style={{
              backgroundColor: s.bg,
              borderWidth: s.borderWidth,
              borderColor: s.borderColor,
            }}
          >
            <Text
              style={{
                fontFamily: item === currentChapter ? "Inter_700Bold" : "Inter_500Medium",
                color: s.textColor,
                fontSize: 14,
              }}
            >
              {item}
            </Text>
            {/* Punto completado */}
            {completedChapters.includes(item) && item !== currentChapter && (
              <View
                className="absolute bottom-1.5 w-1 h-1 rounded-full"
                style={{ backgroundColor: Colors.brand[400] }}
              />
            )}
          </TouchableOpacity>
        );
      }}
    />
  );
}
