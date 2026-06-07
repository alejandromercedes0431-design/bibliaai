import React, { useState } from "react";
import { View, Text, TouchableOpacity, FlatList, TextInput, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Colors } from "@/constants/Colors";
import { useBibleStore } from "@/store";
import { BIBLE_BOOKS } from "@/constants/BibleBooks";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import type { BibleBook } from "@/types";

type Testament = "old" | "new";

export default function BooksScreen() {
  const [testament, setTestament] = useState<Testament>("old");
  const [search, setSearch] = useState("");
  const { setCurrentBook } = useBibleStore();

  const filtered = BIBLE_BOOKS.filter(
    (b) =>
      b.testament === testament &&
      b.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleSelectBook = (book: BibleBook) => {
    setCurrentBook(book);
    router.push(`/bible/${book.id}` as any);
  };

  return (
    <View style={styles.container}>
      <AnimatedBackground />
      <SafeAreaView edges={["top"]} style={styles.flex1}>
        {/* ── Header ─────────────────────────────── */}
        <Animated.View entering={FadeInDown.duration(600).delay(100)} style={styles.header}>
          <Text style={styles.headerTitle}>La Biblia</Text>

          {/* Buscador */}
          <View style={styles.searchContainer}>
            <BlurView intensity={40} tint="dark" style={styles.searchBlur}>
              <Ionicons name="search" size={18} color={Colors.text.secondary} />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Buscar libro..."
                placeholderTextColor={Colors.text.muted}
                style={styles.searchInput}
              />
              {search.length > 0 && (
                <TouchableOpacity onPress={() => setSearch("")} style={styles.clearButton}>
                  <Ionicons name="close-circle" size={18} color={Colors.text.muted} />
                </TouchableOpacity>
              )}
            </BlurView>
          </View>
        </Animated.View>

        {/* ── Toggle testamento ───────────────────── */}
        <Animated.View entering={FadeInDown.duration(600).delay(200)} style={styles.toggleContainer}>
          <BlurView intensity={30} tint="dark" style={styles.toggleBlur}>
            {(["old", "new"] as Testament[]).map((t) => (
              <TouchableOpacity
                key={t}
                onPress={() => setTestament(t)}
                style={[
                  styles.toggleButton,
                  testament === t && styles.toggleButtonActive
                ]}
              >
                <Text
                  style={[
                    styles.toggleText,
                    testament === t && styles.toggleTextActive
                  ]}
                >
                  {t === "old" ? "Antiguo Testamento" : "Nuevo Testamento"}
                </Text>
                <Text
                  style={[
                    styles.toggleSubText,
                    testament === t && styles.toggleSubTextActive
                  ]}
                >
                  {t === "old" ? "39 libros" : "27 libros"}
                </Text>
              </TouchableOpacity>
            ))}
          </BlurView>
        </Animated.View>

        {/* ── Lista de libros ─────────────────────── */}
        <Animated.View entering={FadeInDown.duration(600).delay(300)} style={styles.flex1}>
          <FlatList
            data={filtered}
            keyExtractor={(item) => String(item.id)}
            numColumns={2}
            contentContainerStyle={styles.listContent}
            columnWrapperStyle={styles.columnWrapper}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <BookCard book={item} onPress={() => handleSelectBook(item)} />
            )}
          />
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

function BookCard({ book, onPress }: { book: BibleBook; onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.cardContainer}>
      <BlurView intensity={20} tint="dark" style={styles.cardBlur}>
        <View style={styles.cardHeader}>
          <View style={styles.cardAbbrContainer}>
            <Text style={styles.cardAbbr}>{book.abbr}</Text>
          </View>
          <Text style={styles.cardChapters}>{book.chapters} cap.</Text>
        </View>

        <Text style={styles.cardName} numberOfLines={2}>
          {book.name}
        </Text>
      </BlurView>
    </TouchableOpacity>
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
    paddingBottom: 16,
  },
  headerTitle: {
    fontFamily: "PlayfairDisplay_700Bold",
    color: Colors.text.primary,
    fontSize: 32,
    marginBottom: 16,
  },
  searchContainer: {
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  searchBlur: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontFamily: "Inter_400Regular",
    color: Colors.text.primary,
    fontSize: 16,
  },
  clearButton: {
    padding: 4,
  },
  toggleContainer: {
    marginHorizontal: 24,
    marginBottom: 16,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
  },
  toggleBlur: {
    flexDirection: "row",
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 14,
    alignItems: "center",
    borderRadius: 14,
  },
  toggleButtonActive: {
    backgroundColor: Colors.brand[500],
  },
  toggleText: {
    fontFamily: "Inter_400Regular",
    color: Colors.text.secondary,
    fontSize: 13,
  },
  toggleTextActive: {
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
  toggleSubText: {
    fontFamily: "Inter_400Regular",
    color: Colors.text.muted,
    fontSize: 11,
    marginTop: 2,
  },
  toggleSubTextActive: {
    color: Colors.brand[200],
  },
  listContent: {
    paddingHorizontal: 24,
    paddingBottom: 120,
    paddingTop: 8,
    gap: 12,
  },
  columnWrapper: {
    gap: 12,
  },
  cardContainer: {
    flex: 1,
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
    minHeight: 110,
  },
  cardBlur: {
    flex: 1,
    padding: 16,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  cardAbbrContainer: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.05)",
  },
  cardAbbr: {
    fontFamily: "Inter_700Bold",
    color: Colors.brand[400],
    fontSize: 12,
  },
  cardChapters: {
    color: Colors.text.muted,
    fontSize: 12,
  },
  cardName: {
    fontFamily: "Inter_600SemiBold",
    color: Colors.text.primary,
    fontSize: 16,
  },
});
