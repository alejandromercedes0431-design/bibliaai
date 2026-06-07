import React, { useState, useEffect, useCallback } from "react";
import { 
  View, Text, StyleSheet, TextInput, FlatList, 
  TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform 
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Colors } from "@/constants/Colors";
import { searchVerses, SearchResult } from "@/services/bibleService";

export default function SearchScreen() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  // Debounced search effect
  useEffect(() => {
    const handler = setTimeout(async () => {
      if (query.trim().length >= 3) {
        setLoading(true);
        setHasSearched(true);
        try {
          const res = await searchVerses(query);
          setResults(res);
        } catch (error) {
          console.error("Error searching:", error);
        } finally {
          setLoading(false);
        }
      } else {
        setResults([]);
        setHasSearched(false);
      }
    }, 500); // 500ms debounce

    return () => clearTimeout(handler);
  }, [query]);

  const handleResultPress = (item: SearchResult) => {
    // Navigates to the reader and theoretically scrolls to or highlights the verse
    router.push(`/bible/${item.bookId}/${item.chapter}?verse=${item.verse}`);
  };

  const renderItem = ({ item }: { item: SearchResult }) => (
    <TouchableOpacity 
      style={styles.resultCard} 
      activeOpacity={0.7}
      onPress={() => handleResultPress(item)}
    >
      <View style={styles.resultHeader}>
        <Ionicons name="book" size={14} color={Colors.brand[400]} />
        <Text style={styles.resultRef}>
          {item.bookName} {item.chapter}:{item.verse}
        </Text>
      </View>
      <Text style={styles.resultText} numberOfLines={3}>
        {item.text}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={Colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>Buscador Bíblico</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color={Colors.text.muted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Ej. 'Amor', 'David', 'Jesús lloró'..."
            placeholderTextColor={Colors.text.muted}
            value={query}
            onChangeText={setQuery}
            autoFocus
            returnKeyType="search"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery("")}>
              <Ionicons name="close-circle" size={20} color={Colors.text.muted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <KeyboardAvoidingView 
        style={styles.flex1} 
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {loading ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={Colors.brand[500]} />
            <Text style={styles.loadingText}>Buscando en las Escrituras...</Text>
          </View>
        ) : hasSearched && results.length === 0 ? (
          <View style={styles.centerContainer}>
            <Ionicons name="search-outline" size={48} color={Colors.text.muted} style={{ opacity: 0.5 }} />
            <Text style={styles.emptyText}>No se encontraron resultados para "{query}"</Text>
          </View>
        ) : !hasSearched ? (
          <View style={styles.centerContainer}>
            <Ionicons name="book-outline" size={48} color={Colors.text.muted} style={{ opacity: 0.3 }} />
            <Text style={styles.emptyText}>Escribe una palabra o frase para buscar</Text>
          </View>
        ) : (
          <FlatList
            data={results}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderItem}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            keyboardDismissMode="on-drag"
          />
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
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
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: {
    width: 40, height: 40,
    alignItems: "center", justifyContent: "center",
  },
  title: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 18,
    color: Colors.text.primary,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 50,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontFamily: "Inter_400Regular",
    fontSize: 16,
    color: Colors.text.primary,
    height: "100%",
  },
  listContent: {
    padding: 16,
    paddingBottom: 100, // Extra padding for tab bar if needed
    gap: 12,
  },
  resultCard: {
    backgroundColor: "rgba(255,255,255,0.03)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    borderRadius: 16,
    padding: 16,
  },
  resultHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  resultRef: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: Colors.brand[400],
  },
  resultText: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    color: Colors.text.primary,
    lineHeight: 22,
  },
  centerContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  loadingText: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    color: Colors.text.muted,
    marginTop: 16,
  },
  emptyText: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    color: Colors.text.muted,
    textAlign: "center",
    marginTop: 16,
    lineHeight: 22,
  },
});
