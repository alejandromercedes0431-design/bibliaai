import React from "react";
import { View, Text, TouchableOpacity, FlatList, StyleSheet, Dimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import Animated, { FadeInDown, ZoomIn } from "react-native-reanimated";
import { Colors } from "@/constants/Colors";
import { BIBLE_BOOKS } from "@/constants/BibleBooks";
import { useBibleStore } from "@/store";
import { AnimatedBackground } from "@/components/AnimatedBackground";

const { width } = Dimensions.get("window");
const COLUMNS = 5;
const CELL_SIZE = (width - 48 - (COLUMNS - 1) * 10) / COLUMNS;

export default function ChaptersScreen() {
  const { bookId } = useLocalSearchParams<{ bookId: string }>();
  const { setCurrentChapter } = useBibleStore();

  const book = BIBLE_BOOKS.find((b) => b.id === Number(bookId));
  if (!book) return null;

  const chapters = Array.from({ length: book.chapters }, (_, i) => i + 1);

  const handleSelect = (chapter: number) => {
    setCurrentChapter(chapter);
    router.push(`/bible/${bookId}/${chapter}` as any);
  };

  return (
    <View style={styles.container}>
      <AnimatedBackground />
      <SafeAreaView edges={["top"]} style={styles.flex1}>
        {/* Header */}
        <Animated.View entering={FadeInDown.duration(500).delay(50)} style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <BlurView intensity={40} tint="dark" style={styles.backBlur}>
              <Ionicons name="chevron-back" size={22} color={Colors.text.primary} />
            </BlurView>
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <Text style={styles.headerTitle}>{book.name}</Text>
            <Text style={styles.headerSubtitle}>
              {book.chapters} capítulos · {book.testament === "old" ? "Antiguo" : "Nuevo"} Testamento
            </Text>
          </View>
        </Animated.View>

        {/* Section label */}
        <Animated.View entering={FadeInDown.duration(500).delay(150)}>
          <Text style={styles.sectionLabel}>Selecciona un capítulo</Text>
        </Animated.View>

        {/* Grid */}
        <FlatList
          data={chapters}
          keyExtractor={(item) => String(item)}
          numColumns={COLUMNS}
          contentContainerStyle={styles.gridContent}
          columnWrapperStyle={styles.columnWrapper}
          showsVerticalScrollIndicator={false}
          renderItem={({ item, index }) => (
            <Animated.View entering={ZoomIn.duration(300).delay(Math.min(index * 20, 400))}>
              <TouchableOpacity onPress={() => handleSelect(item)} style={styles.chapterCell}>
                <BlurView intensity={25} tint="dark" style={styles.chapterBlur}>
                  <Text style={styles.chapterNumber}>{item}</Text>
                </BlurView>
              </TouchableOpacity>
            </Animated.View>
          )}
        />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark[900],
  },
  flex1: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  backBlur: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  headerInfo: {
    flex: 1,
  },
  headerTitle: {
    fontFamily: "PlayfairDisplay_700Bold",
    color: Colors.text.primary,
    fontSize: 26,
  },
  headerSubtitle: {
    fontFamily: "Inter_400Regular",
    color: Colors.text.secondary,
    fontSize: 13,
    marginTop: 2,
  },
  sectionLabel: {
    fontFamily: "Inter_600SemiBold",
    color: Colors.text.muted,
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 1.5,
    marginHorizontal: 28,
    marginBottom: 16,
  },
  gridContent: {
    paddingHorizontal: 24,
    paddingBottom: 120,
    gap: 10,
  },
  columnWrapper: {
    gap: 10,
  },
  chapterCell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
  },
  chapterBlur: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  chapterNumber: {
    fontFamily: "Inter_600SemiBold",
    color: Colors.text.primary,
    fontSize: 16,
  },
});
