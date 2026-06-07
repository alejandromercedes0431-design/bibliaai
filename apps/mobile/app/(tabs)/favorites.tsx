import React, { useState } from "react";
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, Dimensions, Alert
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useFavoritesStore } from "@/store";
import type { Favorite } from "@/types";

const { width } = Dimensions.get("window");

const C = {
  bg:          "#06040A",
  card:        "rgba(19, 14, 31, 0.95)",
  border:      "rgba(255, 255, 255, 0.07)",
  textPrimary: "#FFFFFF",
  textSecond:  "#B8B3C4",
  textMuted:   "#7D768A",
  brand:       "#5B42FF",
  brandLight:  "#7B6EFF",
  gold:        "#FFD033",
  accent:      "#C084FC",
};

export default function FavoritesScreen() {
  const { favorites, removeFavorite } = useFavoritesStore();

  const confirmRemove = (id: string, ref: string) => {
    Alert.alert(
      "Eliminar favorito",
      `¿Quitar "${ref}" de tus favoritos?`,
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Eliminar", style: "destructive", onPress: () => removeFavorite(id) },
      ]
    );
  };

  return (
    <View style={styles.root}>
      {/* Atmospheric blobs */}
      <View style={styles.blob1} />
      <View style={styles.blob2} />
      <View style={styles.blobOverlay} />

      <SafeAreaView edges={["top"]} style={styles.flex1}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>Favoritos</Text>
            <Text style={styles.headerSubtitle}>
              {favorites.length === 0
                ? "Ningún versículo guardado"
                : `${favorites.length} versículo${favorites.length !== 1 ? "s" : ""} guardado${favorites.length !== 1 ? "s" : ""}`}
            </Text>
          </View>
          <View style={styles.headerBadge}>
            <Ionicons name="bookmarks" size={18} color={C.accent} />
          </View>
        </View>

        {favorites.length === 0 ? (
          <EmptyState />
        ) : (
          <FlatList
            data={favorites}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <FavoriteCard
                item={item}
                onRemove={() => confirmRemove(item.id, `${item.bookName} ${item.chapter}:${item.verse}`)}
                onPress={() => router.push(`/bible/${item.bookId}/${item.chapter}` as any)}
              />
            )}
          />
        )}
      </SafeAreaView>
    </View>
  );
}

function FavoriteCard({
  item,
  onRemove,
  onPress,
}: {
  item: Favorite;
  onRemove: () => void;
  onPress: () => void;
}) {
  const [pressed, setPressed] = useState(false);

  return (
    <TouchableOpacity
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      activeOpacity={0.85}
      style={[styles.card, pressed && styles.cardPressed]}
    >
      {/* Top row: reference + remove */}
      <View style={styles.cardHeader}>
        <View style={styles.cardRefRow}>
          <LinearGradient
            colors={["#5B42FF", "#7B6EFF"]}
            style={styles.cardRefDot}
          />
          <Text style={styles.cardRef}>
            {item.bookName} {item.chapter}:{item.verse}
          </Text>
        </View>
        <TouchableOpacity
          onPress={onRemove}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          style={styles.removeBtn}
        >
          <Ionicons name="trash-outline" size={16} color={C.textMuted} />
        </TouchableOpacity>
      </View>

      {/* Verse text */}
      <Text style={styles.cardText} numberOfLines={5}>
        "{item.text}"
      </Text>

      {/* Note (if exists) */}
      {item.note && (
        <View style={styles.noteBox}>
          <Ionicons name="pencil-outline" size={12} color={C.accent} style={{ marginTop: 2 }} />
          <Text style={styles.noteText}>{item.note}</Text>
        </View>
      )}

      {/* Footer: date + go arrow */}
      <View style={styles.cardFooter}>
        <View style={styles.dateRow}>
          <Ionicons name="calendar-outline" size={12} color={C.textMuted} />
          <Text style={styles.dateText}>
            {new Date(item.createdAt).toLocaleDateString("es-DO", {
              day: "numeric", month: "short", year: "numeric",
            })}
          </Text>
        </View>
        <View style={styles.goRow}>
          <Text style={styles.goText}>Ir al capítulo</Text>
          <Ionicons name="chevron-forward" size={14} color={C.brandLight} />
        </View>
      </View>
    </TouchableOpacity>
  );
}

function EmptyState() {
  return (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconRing}>
        <Ionicons name="bookmarks-outline" size={44} color={C.brandLight} />
      </View>
      <Text style={styles.emptyTitle}>Sin favoritos aún</Text>
      <Text style={styles.emptySubtitle}>
        Mantén presionado cualquier versículo mientras lees para guardarlo aquí.
      </Text>
      <TouchableOpacity
        onPress={() => router.push("/(tabs)/books")}
        style={styles.emptyBtn}
      >
        <LinearGradient colors={["#5B42FF", "#3D24E6"]} style={styles.emptyBtnGrad}>
          <Ionicons name="book-outline" size={16} color="#fff" />
          <Text style={styles.emptyBtnText}>Comenzar a leer</Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: C.bg,
  },
  flex1: { flex: 1 },

  // Blobs
  blob1: {
    position: "absolute",
    top: -60,
    left: -80,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: "#2B16B8",
    opacity: 0.2,
  },
  blob2: {
    position: "absolute",
    bottom: 80,
    right: -60,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: "#6C5CE7",
    opacity: 0.12,
  },
  blobOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(6, 4, 10, 0.6)",
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  headerTitle: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 32,
    color: C.textPrimary,
  },
  headerSubtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: C.textMuted,
    marginTop: 4,
  },
  headerBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(192, 132, 252, 0.1)",
    borderWidth: 1,
    borderColor: "rgba(192, 132, 252, 0.2)",
    alignItems: "center",
    justifyContent: "center",
  },

  // List
  listContent: {
    padding: 20,
    paddingBottom: 120,
    gap: 16,
  },

  // Card
  card: {
    backgroundColor: C.card,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: C.border,
  },
  cardPressed: {
    borderColor: "rgba(91, 66, 255, 0.3)",
    backgroundColor: "rgba(19, 14, 31, 1)",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  cardRefRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  cardRefDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  cardRef: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: C.brandLight,
    letterSpacing: 0.3,
  },
  removeBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.04)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: C.border,
  },
  cardText: {
    fontFamily: "Inter_400Regular",
    fontSize: 16,
    lineHeight: 26,
    color: C.textPrimary,
    marginBottom: 14,
    fontStyle: "italic",
  },
  noteBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    backgroundColor: "rgba(192, 132, 252, 0.07)",
    borderWidth: 1,
    borderColor: "rgba(192, 132, 252, 0.15)",
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },
  noteText: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: C.textSecond,
    flex: 1,
    lineHeight: 19,
  },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.04)",
  },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  dateText: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: C.textMuted,
  },
  goRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  goText: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    color: C.brandLight,
  },

  // Empty state
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
    paddingBottom: 80,
  },
  emptyIconRing: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(91, 66, 255, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(91, 66, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 28,
  },
  emptyTitle: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 26,
    color: C.textPrimary,
    textAlign: "center",
    marginBottom: 12,
  },
  emptySubtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    color: C.textSecond,
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 36,
  },
  emptyBtn: {
    borderRadius: 18,
    overflow: "hidden",
  },
  emptyBtnGrad: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 28,
    paddingVertical: 16,
  },
  emptyBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: "#fff",
  },
});
