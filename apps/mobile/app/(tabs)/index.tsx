import React from "react";
import {
  ScrollView, View, Text, TouchableOpacity,
  Dimensions, StyleSheet, Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "@/constants/Colors";
import { DAILY_VERSES } from "@/constants/DailyVerses";
import { BIBLE_BOOKS } from "@/constants/BibleBooks";
import { READING_PLANS_DB } from "@/constants/ReadingPlansData";
import { useBibleStore, useUserStore, useFavoritesStore, useReadingPlanStore } from "@/store";

const { width } = Dimensions.get("window");
const ACTION_CELL = (width - 48 - 24) / 4; // 4 cells with padding + gaps

// Calcula el día del año (1-365) para escoger un versículo determinístico
const getDayOfYear = () => {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  const oneDay = 1000 * 60 * 60 * 24;
  return Math.floor(diff / oneDay);
};

const dayIndex = getDayOfYear() % DAILY_VERSES.length;
const VERSE_OF_DAY = DAILY_VERSES[dayIndex];

const QUICK_ACTIONS = [
  { icon: "book-outline",      label: "Leer",      route: "/(tabs)/books"     },
  { icon: "search-outline",    label: "Buscar",    route: "/(tabs)/search"    },
  { icon: "sparkles-outline",  label: "IA Biblia", route: "/(tabs)/ai-chat"   },
  { icon: "bookmark-outline",  label: "Favoritos", route: "/(tabs)/favorites" },
] as const;

export default function HomeScreen() {
  const { currentBook, currentChapter } = useBibleStore();
  const { user } = useUserStore();
  const { addFavorite, removeFavorite, isFavorite } = useFavoritesStore();
  const { activePlans, getPlanProgress } = useReadingPlanStore();

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Buenos días" :
    hour < 19 ? "Buenas tardes" :
                "Buenas noches";

  // Parsear la referencia del versículo del día (ej. "Juan 3:16")
  const match = VERSE_OF_DAY.ref.match(/(.+) (\d+):(\d+)/);
  let dailyVerseId = "0";
  let isDailyVerseFav = false;
  
  if (match) {
    const bookName = match[1];
    const chapterNum = parseInt(match[2]);
    const verseNum = parseInt(match[3]);
    const bookObj = BIBLE_BOOKS.find((b) => b.name === bookName);
    
    if (bookObj) {
      // Create a deterministic unique ID based on book, chapter, verse
      const idNum = bookObj.id * 1000000 + chapterNum * 1000 + verseNum;
      dailyVerseId = String(idNum);
      isDailyVerseFav = isFavorite(idNum);
    }
  }

  const handleToggleDailyFav = () => {
    if (!match) return;
    const bookName = match[1];
    const chapterNum = parseInt(match[2]);
    const verseNum = parseInt(match[3]);
    const bookObj = BIBLE_BOOKS.find((b) => b.name === bookName);
    
    if (!bookObj) return;
    const idNum = bookObj.id * 1000000 + chapterNum * 1000 + verseNum;

    if (isFavorite(idNum)) {
      removeFavorite(String(idNum));
    } else {
      addFavorite({
        id: String(idNum),
        verseId: idNum,
        bookId: bookObj.id,
        bookName: bookObj.name,
        chapter: chapterNum,
        verse: verseNum,
        text: VERSE_OF_DAY.text,
        createdAt: new Date().toISOString(),
      });
    }
  };

  // Determinar qué planes mostrar (activos primero, si no, sugerencias)
  const plansToShow = activePlans.length > 0 
    ? activePlans.map(ap => READING_PLANS_DB.find(p => p.id === ap.planId)).filter(Boolean)
    : READING_PLANS_DB.slice(0, 3);

  return (
    <View style={styles.root}>
      {/* Atmospheric gradient blobs */}
      <View style={styles.blob1} />
      <View style={styles.blob2} />
      <View style={styles.blobOverlay} />

      <SafeAreaView edges={["top"]} style={styles.flex1}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* ── Header ────────────────────────── */}
          <View style={styles.header}>
            <View>
              <Text style={styles.greeting}>{greeting}</Text>
              <Text style={styles.name}>{user?.name ?? "Explorador"}</Text>
            </View>
            <View style={{ flexDirection: "row", gap: 12 }}>
              <TouchableOpacity
                onPress={() => router.push("/(tabs)/search")}
                style={styles.avatarBtn}
              >
                <Ionicons name="search-outline" size={22} color="#fff" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => router.push("/(tabs)/profile")}
                style={styles.avatarBtn}
              >
                <Ionicons name="person-outline" size={22} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>

          {/* ── Versículo del día ─────────────── */}
          <View style={styles.verseCard}>
            <LinearGradient
              colors={["#3D24E6", "#1C0D8A"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.verseGradient}
            >
              {/* decorative circles */}
              <View style={styles.decCircle1} />
              <View style={styles.decCircle2} />

              <View style={styles.verseLabelRow}>
                <Ionicons name="sparkles" size={12} color={Colors.gold[400]} />
                <Text style={styles.verseLabel}>Versículo del día</Text>
              </View>
              <Text style={styles.verseText}>"{VERSE_OF_DAY.text}"</Text>
              <View style={styles.verseFooter}>
                <Text style={styles.verseRef}>— {VERSE_OF_DAY.ref}</Text>
                <TouchableOpacity onPress={handleToggleDailyFav} style={styles.saveBtn}>
                  <Ionicons name={isDailyVerseFav ? "bookmark" : "bookmark-outline"} size={14} color={isDailyVerseFav ? Colors.gold[400] : "#fff"} />
                  <Text style={[styles.saveBtnText, isDailyVerseFav && { color: Colors.gold[400] }]}>
                    {isDailyVerseFav ? "Guardado" : "Guardar"}
                  </Text>
                </TouchableOpacity>
              </View>
            </LinearGradient>
          </View>

          {/* ── Acciones rápidas ─────────────── */}
          <Text style={styles.sectionLabel}>Explorar</Text>
          <View style={styles.actionsRow}>
            {QUICK_ACTIONS.map((action) => (
              <TouchableOpacity
                key={action.label}
                onPress={() => router.push(action.route as any)}
                style={styles.actionCell}
              >
                <View style={styles.actionIconBg}>
                  <Ionicons name={action.icon as any} size={22} color="#fff" />
                </View>
                <Text style={styles.actionLabel}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* ── Continuar leyendo ─────────────── */}
          {currentBook && (
            <>
              <Text style={styles.sectionLabel}>Continuar leyendo</Text>
              <TouchableOpacity
                onPress={() => router.push(`/bible/${currentBook.id}/${currentChapter}` as any)}
                style={styles.continueCard}
              >
                <LinearGradient
                  colors={["#5B42FF", "#2B16B8"]}
                  style={styles.continueIconWrap}
                >
                  <Ionicons name="book-outline" size={22} color="#fff" />
                </LinearGradient>
                <View style={styles.flex1}>
                  <Text style={styles.continueTitle}>{currentBook.name}</Text>
                  <Text style={styles.continueSubtitle}>Capítulo {currentChapter}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={Colors.text.muted} />
              </TouchableOpacity>
            </>
          )}

          {/* ── Planes de lectura ─────────────── */}
          <View style={styles.plansSectionHeader}>
            <Text style={styles.sectionLabel}>Planes de lectura</Text>
            <TouchableOpacity onPress={() => router.push("/plans" as any)}>
              <Text style={styles.viewAll}>Explorar</Text>
            </TouchableOpacity>
          </View>

          {plansToShow.map((plan: any) => {
            const progress = getPlanProgress(plan.id, plan.durationDays);
            return (
              <TouchableOpacity 
                key={plan.id} 
                style={styles.planCard}
                onPress={() => router.push(`/plans/${plan.id}` as any)}
              >
                <View style={[styles.planIconWrap, { backgroundColor: plan.color + "22" }]}>
                  <Ionicons name={plan.icon as any} size={22} color={plan.color} />
                </View>
                <View style={styles.flex1}>
                  <View style={styles.planTitleRow}>
                    <Text style={styles.planTitle}>{plan.title}</Text>
                    <Text style={[styles.planPct, { color: plan.color }]}>{progress}%</Text>
                  </View>
                  <Text style={styles.planDays}>{plan.durationDays} días</Text>
                  <View style={styles.progressBg}>
                    <View
                      style={[
                        styles.progressFill,
                        { width: `${progress}%`, backgroundColor: plan.color },
                      ]}
                    />
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#06040A",
  },
  flex1: { flex: 1 },

  // ── Background blobs ─────────────────
  blob1: {
    position: "absolute",
    top: -80,
    left: -60,
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: "#2B16B8",
    opacity: 0.25,
  },
  blob2: {
    position: "absolute",
    bottom: 100,
    right: -80,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: "#1C0D8A",
    opacity: 0.2,
  },
  blobOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(6, 4, 10, 0.55)",
  },

  scrollContent: { paddingBottom: 120 },

  // ── Header ───────────────────────────
  header: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  greeting: {
    fontFamily: "Inter_500Medium",
    color: Colors.text.secondary,
    fontSize: 14,
  },
  name: {
    fontFamily: "PlayfairDisplay_700Bold",
    color: "#fff",
    fontSize: 30,
    marginTop: 2,
  },
  avatarBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },

  // ── Versículo del día ────────────────
  verseCard: {
    marginHorizontal: 24,
    marginTop: 24,
    borderRadius: 24,
    overflow: "hidden",
  },
  verseGradient: {
    padding: 24,
    overflow: "hidden",
  },
  decCircle1: {
    position: "absolute",
    top: -40,
    right: -40,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: "rgba(255,255,255,0.05)",
  },
  decCircle2: {
    position: "absolute",
    bottom: -30,
    left: -30,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(255,255,255,0.04)",
  },
  verseLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },
  verseLabel: {
    fontFamily: "Inter_600SemiBold",
    color: Colors.gold[400],
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 1.5,
    marginLeft: 6,
  },
  verseText: {
    fontFamily: "PlayfairDisplay_400Regular_Italic",
    color: "#fff",
    fontSize: 19,
    lineHeight: 30,
    marginBottom: 20,
  },
  verseFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  verseRef: {
    fontFamily: "Inter_600SemiBold",
    color: "rgba(255,255,255,0.6)",
    fontSize: 13,
  },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.15)",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  saveBtnText: {
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
    fontSize: 12,
    marginLeft: 6,
  },

  // ── Section labels ───────────────────
  sectionLabel: {
    fontFamily: "Inter_600SemiBold",
    color: Colors.text.muted,
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 1.5,
    marginHorizontal: 24,
    marginTop: 32,
    marginBottom: 16,
  },

  // ── Quick actions ────────────────────
  actionsRow: {
    flexDirection: "row",
    paddingHorizontal: 24,
    justifyContent: "space-between",
  },
  actionCell: {
    width: ACTION_CELL,
    alignItems: "center",
  },
  actionIconBg: {
    width: ACTION_CELL,
    height: ACTION_CELL,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  actionLabel: {
    fontFamily: "Inter_500Medium",
    color: Colors.text.secondary,
    fontSize: 11,
    textAlign: "center",
  },

  // ── Continue reading ─────────────────
  continueCard: {
    marginHorizontal: 24,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
  },
  continueIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  continueTitle: {
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
    fontSize: 17,
  },
  continueSubtitle: {
    fontFamily: "Inter_400Regular",
    color: Colors.text.secondary,
    fontSize: 13,
    marginTop: 3,
  },

  // ── Plans ────────────────────────────
  plansSectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingRight: 24,
  },
  viewAll: {
    fontFamily: "Inter_600SemiBold",
    color: Colors.brand[400],
    fontSize: 13,
    marginTop: 32,
  },
  planCard: {
    marginHorizontal: 24,
    marginBottom: 14,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
  },
  planIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  planTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 3,
  },
  planTitle: {
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
    fontSize: 15,
    flex: 1,
  },
  planPct: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
    marginLeft: 8,
  },
  planDays: {
    fontFamily: "Inter_400Regular",
    color: Colors.text.secondary,
    fontSize: 12,
    marginBottom: 8,
  },
  progressBg: {
    height: 5,
    borderRadius: 3,
    backgroundColor: "rgba(255,255,255,0.06)",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
});
