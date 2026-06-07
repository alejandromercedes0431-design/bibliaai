import React, { useRef, useState } from "react";
import {
  View, Text, ScrollView, TouchableOpacity,
  Share, Modal, StyleSheet, ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, router } from "expo-router";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown, FadeIn, SlideInDown } from "react-native-reanimated";
import { Colors } from "@/constants/Colors";
import { BIBLE_BOOKS } from "@/constants/BibleBooks";
import { useBibleStore, useFavoritesStore, useUserStore, useProgressStore, useHighlightsStore } from "@/store";
import { useBibleChapter } from "@/hooks/useBibleChapter";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { AudioService } from "@/services/AudioService";
import { ShareImageModal } from "@/components/ShareImageModal";
import { AdBanner } from "@/components/AdBanner";
import type { BibleVerse } from "@/types";



export default function ReadingScreen() {
  const { bookId, chapter } = useLocalSearchParams<{ bookId: string; chapter: string }>();
  const { settings, updateSettings } = useUserStore();
  const { addFavorite, removeFavorite, isFavorite } = useFavoritesStore();
  const { addHighlight, removeHighlight, getHighlightColor } = useHighlightsStore();
  const { setCurrentChapter } = useBibleStore();
  const { recordReadingSession } = useProgressStore();

  const [selectedVerse, setSelectedVerse] = useState<BibleVerse | null>(null);
  const [menuVisible, setMenuVisible] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [shareImageVisible, setShareImageVisible] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  // Stop audio on unmount
  React.useEffect(() => {
    return () => {
      AudioService.stop();
    };
  }, []);

  const book = BIBLE_BOOKS.find((b) => b.id === Number(bookId));
  const chapterNum = Number(chapter);
  const { verses, isLoading, isOffline, error, refetch } = useBibleChapter(Number(bookId), chapterNum);
  const fontSize = settings.fontSize ?? 18;

  React.useEffect(() => {
    if (!isLoading && verses.length > 0) {
      recordReadingSession();
    }
  }, [isLoading, verses.length]);

  if (!book) return null;

  const handleVerseLongPress = (verse: BibleVerse) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSelectedVerse(verse);
    setMenuVisible(true);
  };

  const handleFavorite = () => {
    if (!selectedVerse || !book) return;
    const fav = {
      id: String(selectedVerse.id),
      verseId: selectedVerse.id,
      bookId: selectedVerse.bookId,
      bookName: book.name,
      chapter: selectedVerse.chapter,
      verse: selectedVerse.verse,
      text: selectedVerse.text,
      createdAt: new Date().toISOString(),
    };
    if (isFavorite(selectedVerse.id)) {
      removeFavorite(String(selectedVerse.id));
    } else {
      addFavorite(fav);
    }
    setMenuVisible(false);
  };

  const handleHighlight = (color: string) => {
    if (!selectedVerse || !book) return;
    
    // Toggle: if the same color is selected, remove the highlight
    const currentColor = getHighlightColor(selectedVerse.id);
    if (currentColor === color) {
      removeHighlight(String(selectedVerse.id));
    } else {
      addHighlight({
        id: String(selectedVerse.id),
        verseId: selectedVerse.id,
        bookId: selectedVerse.bookId,
        chapter: selectedVerse.chapter,
        verse: selectedVerse.verse,
        color: color,
      });
    }
    setMenuVisible(false);
  };

  const handleShare = async () => {
    if (!selectedVerse || !book) return;
    await Share.share({
      message: `"${selectedVerse.text}"\n— ${book.name} ${selectedVerse.chapter}:${selectedVerse.verse} (RVR1960)\n\nCompartido desde BibliaAI`,
    });
    setMenuVisible(false);
  };

  const goChapter = (delta: number) => {
    const next = chapterNum + delta;
    if (next < 1 || next > book.chapters) return;
    AudioService.stop();
    setIsPlayingAudio(false);
    setCurrentChapter(next);
    router.replace(`/bible/${bookId}/${next}` as any);
  };

  const handleToggleAudio = async () => {
    if (isPlayingAudio) {
      await AudioService.stop();
      setIsPlayingAudio(false);
    } else {
      if (verses.length === 0) return;
      const textToRead = `${book.name}, Capítulo ${chapterNum}. ${verses.map(v => v.text).join(" ")}`;
      setIsPlayingAudio(true);
      await AudioService.play(textToRead, () => {
        setIsPlayingAudio(false);
      });
    }
  };

  return (
    <View style={styles.container}>
      <AnimatedBackground />
      <SafeAreaView edges={["top"]} style={styles.flex1}>
        {/* ── Header ─────────────────────────── */}
        <Animated.View entering={FadeInDown.duration(400)}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.navButton}>
              <BlurView intensity={40} tint="dark" style={styles.navButtonBlur}>
                <Ionicons name="chevron-back" size={22} color={Colors.text.primary} />
              </BlurView>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => router.back()} style={styles.headerCenter}>
              <Text style={styles.headerTitle}>{book.name}</Text>
              <Text style={styles.headerSubtitle}>Capítulo {chapterNum}</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setSettingsVisible(true)} style={styles.navButton}>
              <BlurView intensity={40} tint="dark" style={styles.navButtonBlur}>
                <Ionicons name="settings-outline" size={20} color={Colors.text.primary} />
              </BlurView>
            </TouchableOpacity>

            {/* Audio Toggle Button */}
            {!isLoading && !isOffline && (
              <TouchableOpacity onPress={handleToggleAudio} style={[styles.navButton, { marginLeft: 8 }]}>
                <BlurView intensity={40} tint="dark" style={styles.navButtonBlur}>
                  <Ionicons name={isPlayingAudio ? "stop" : "volume-high"} size={20} color={isPlayingAudio ? "#F87171" : Colors.brand[400]} />
                </BlurView>
              </TouchableOpacity>
            )}
          </View>
        </Animated.View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* ── Loading / Error / Offline ───────── */}
        {isLoading && (
          <View style={styles.stateContainer}>
            <ActivityIndicator size="large" color={Colors.brand[400]} />
            <Text style={styles.stateText}>Cargando capítulo...</Text>
          </View>
        )}

        {!isLoading && (isOffline || error) && (
          <View style={styles.stateContainer}>
            <Ionicons
              name={isOffline ? "cloud-offline-outline" : "alert-circle-outline"}
              size={48}
              color={Colors.text.muted}
            />
            <Text style={styles.stateTitle}>
              {isOffline ? "Sin conexión" : "Error al cargar"}
            </Text>
            <Text style={styles.stateText}>
              {error}
            </Text>
            <TouchableOpacity onPress={refetch} style={styles.retryButton}>
              <Text style={styles.retryText}>Reintentar</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ── Versos ─────────────────────────── */}
        {!isLoading && verses.length > 0 && (
        <ScrollView
          ref={scrollRef}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.versesContent}
        >
          {verses.map((verse, index) => {
            const fav = isFavorite(verse.id);
            const hlColor = getHighlightColor(verse.id);
            return (
              <Animated.View
                key={verse.id}
                entering={FadeInDown.duration(400).delay(Math.min(index * 40, 500))}
              >
                <TouchableOpacity
                  onLongPress={() => handleVerseLongPress(verse)}
                  activeOpacity={0.7}
                  style={[styles.verseRow, fav && styles.verseRowFav]}
                >
                  {fav && (
                    <View style={styles.favIndicator} />
                  )}
                  <Text
                    style={[
                      styles.verseNumber,
                      fav && { color: Colors.gold[400] },
                    ]}
                  >
                    {verse.verse}
                  </Text>
                  <Text
                    style={[
                      styles.verseText,
                      {
                        fontFamily:
                          settings.fontFamily === "serif"
                            ? "PlayfairDisplay_400Regular"
                            : "Inter_400Regular",
                        fontSize,
                        lineHeight: fontSize * 1.8,
                        color: fav ? Colors.gold[300] : Colors.text.primary,
                        backgroundColor: hlColor ? `${hlColor}40` : "transparent",
                      },
                    ]}
                  >
                    {verse.text}
                  </Text>
                </TouchableOpacity>
              </Animated.View>
            );
          })}

          {/* End decoration */}
          <View style={styles.chapterEnd}>
            <View style={styles.chapterEndLine} />
            <Text style={styles.chapterEndText}>Fin del capítulo {chapterNum}</Text>
            <View style={styles.chapterEndLine} />
          </View>

          {/* Ad Banner para usuarios gratuitos */}
          <AdBanner />
          <View style={{ height: 40 }} />
        </ScrollView>
        )}

        {/* ── Navegación entre capítulos ─────── */}
        <LinearGradient
          colors={["transparent", Colors.dark[900]]}
          style={styles.navGradient}
          pointerEvents="box-none"
        >
          <View style={styles.navButtons}>
            <TouchableOpacity
              onPress={() => goChapter(-1)}
              disabled={chapterNum <= 1}
              style={[styles.chapterNavBtn, chapterNum <= 1 && styles.chapterNavBtnDisabled]}
            >
              <BlurView intensity={40} tint="dark" style={styles.chapterNavBlur}>
                <Ionicons name="chevron-back" size={18} color={chapterNum <= 1 ? Colors.text.muted : Colors.text.primary} />
                <Text style={[styles.chapterNavText, chapterNum <= 1 && styles.chapterNavTextDisabled]}>
                  Anterior
                </Text>
              </BlurView>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => goChapter(1)}
              disabled={chapterNum >= book.chapters}
              style={[styles.chapterNavBtnNext, chapterNum >= book.chapters && styles.chapterNavBtnDisabled]}
            >
              <LinearGradient
                colors={chapterNum >= book.chapters ? ["rgba(255,255,255,0.05)", "rgba(255,255,255,0.05)"] : ["#5B42FF", "#2B16B8"]}
                style={StyleSheet.absoluteFill}
              />
              <Text style={[styles.chapterNavTextNext, chapterNum >= book.chapters && styles.chapterNavTextDisabled]}>
                Siguiente
              </Text>
              <Ionicons name="chevron-forward" size={18} color={chapterNum >= book.chapters ? Colors.text.muted : "#fff"} />
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </SafeAreaView>

      {/* ── Modal acciones de verso ─────────── */}
      <Modal
        visible={menuVisible}
        transparent
        animationType="none"
        onRequestClose={() => setMenuVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setMenuVisible(false)}
        >
          <Animated.View entering={SlideInDown.duration(350).springify()} style={styles.modalSheet}>
            <BlurView intensity={80} tint="dark" style={styles.modalBlur}>
              <View style={styles.modalHandle} />

              {selectedVerse && (
                <>
                  <Text style={styles.modalVerseText} numberOfLines={3}>
                    "{selectedVerse.text}"
                  </Text>
                  <Text style={styles.modalVerseRef}>
                    {book.name} {selectedVerse.chapter}:{selectedVerse.verse}
                  </Text>
                </>
              )}

              <View style={styles.modalDivider} />

              {/* Fila de Colores de Resaltador */}
              <View style={styles.colorRow}>
                {["#FDE047", "#F9A8D4", "#86EFAC", "#93C5FD"].map((c) => {
                  const isSelected = selectedVerse && getHighlightColor(selectedVerse.id) === c;
                  return (
                    <TouchableOpacity
                      key={c}
                      onPress={() => handleHighlight(c)}
                      style={[styles.colorBtn, { backgroundColor: c }, isSelected && styles.colorBtnSelected]}
                    >
                      {isSelected && <Ionicons name="checkmark" size={18} color="rgba(0,0,0,0.5)" />}
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View style={styles.modalDivider} />

              <View style={styles.modalActions}>
                <ActionButton
                  icon={selectedVerse && isFavorite(selectedVerse.id) ? "bookmark" : "bookmark-outline"}
                  label={selectedVerse && isFavorite(selectedVerse.id) ? "Quitar favorito" : "Agregar a favoritos"}
                  color={Colors.gold[400]}
                  onPress={handleFavorite}
                />
                <ActionButton
                  icon="share-outline"
                  label="Compartir texto"
                  color={Colors.brand[400]}
                  onPress={handleShare}
                />
                <ActionButton
                  icon="image-outline"
                  label="Crear Imagen"
                  color="#A78BFA"
                  onPress={() => {
                    setMenuVisible(false);
                    setShareImageVisible(true);
                  }}
                />
                <ActionButton
                  icon="sparkles-outline"
                  label="Preguntar a la IA"
                  color="#34D399"
                  onPress={() => setMenuVisible(false)}
                />
              </View>
            </BlurView>
          </Animated.View>
        </TouchableOpacity>
      </Modal>

      {/* ── Modal de configuracion ─────────── */}
      <Modal
        visible={settingsVisible}
        transparent
        animationType="none"
        onRequestClose={() => setSettingsVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setSettingsVisible(false)}
        >
          <Animated.View entering={SlideInDown.duration(350).springify()} style={styles.modalSheet}>
            <BlurView intensity={80} tint="dark" style={styles.modalBlur}>
              <View style={styles.modalHandle} />
              <Text style={styles.settingsTitle}>Configuración de lectura</Text>
              
              <View style={styles.settingsRow}>
                <Text style={styles.settingsLabel}>Tamaño de texto</Text>
                <View style={styles.fontSizeControls}>
                  <TouchableOpacity
                    onPress={() => updateSettings({ fontSize: Math.max(12, fontSize - 2) })}
                    style={styles.fontBtn}
                  >
                    <Ionicons name="remove" size={24} color={Colors.text.primary} />
                  </TouchableOpacity>
                  <Text style={styles.fontSizeValue}>{fontSize}</Text>
                  <TouchableOpacity
                    onPress={() => updateSettings({ fontSize: Math.min(32, fontSize + 2) })}
                    style={styles.fontBtn}
                  >
                    <Ionicons name="add" size={24} color={Colors.text.primary} />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.modalDivider} />

              <View style={styles.settingsRow}>
                <Text style={styles.settingsLabel}>Estilo de fuente</Text>
              </View>
              <View style={styles.fontFamilyControls}>
                <TouchableOpacity
                  onPress={() => updateSettings({ fontFamily: "sans" })}
                  style={[styles.fontTypeBtn, settings.fontFamily !== "serif" && styles.fontTypeBtnActive]}
                >
                  <Text style={[styles.fontTypeText, { fontFamily: "Inter_600SemiBold" }, settings.fontFamily !== "serif" && styles.fontTypeTextActive]}>Moderna</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => updateSettings({ fontFamily: "serif" })}
                  style={[styles.fontTypeBtn, settings.fontFamily === "serif" && styles.fontTypeBtnActive]}
                >
                  <Text style={[styles.fontTypeText, { fontFamily: "PlayfairDisplay_700Bold" }, settings.fontFamily === "serif" && styles.fontTypeTextActive]}>Clásica</Text>
                </TouchableOpacity>
              </View>

            </BlurView>
          </Animated.View>
        </TouchableOpacity>
      </Modal>

      {/* ── Modal de Compartir Imagen ───────── */}
      <ShareImageModal
        visible={shareImageVisible}
        onClose={() => setShareImageVisible(false)}
        verse={selectedVerse}
        bookName={book?.name || ""}
      />
    </View>
  );
}

function ActionButton({
  icon, label, color, onPress,
}: {
  icon: string; label: string; color: string; onPress: () => void;
}) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.actionBtn}>
      <View style={[styles.actionIconWrapper, { backgroundColor: color + "18" }]}>
        <Ionicons name={icon as any} size={22} color={color} />
      </View>
      <Text style={styles.actionLabel}>{label}</Text>
      <Ionicons name="chevron-forward" size={16} color={Colors.text.muted} />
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
    paddingHorizontal: 20,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  navButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  navButtonBlur: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  headerCenter: {
    alignItems: "center",
  },
  headerTitle: {
    fontFamily: "PlayfairDisplay_700Bold",
    color: Colors.text.primary,
    fontSize: 18,
  },
  headerSubtitle: {
    fontFamily: "Inter_400Regular",
    color: Colors.text.secondary,
    fontSize: 13,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.04)",
    marginHorizontal: 24,
  },
  versesContent: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 160,
  },
  verseRow: {
    flexDirection: "row",
    marginBottom: 20,
    paddingLeft: 8,
    borderRadius: 12,
    position: "relative",
  },
  verseRowFav: {
    backgroundColor: "rgba(255, 208, 51, 0.04)",
  },
  favIndicator: {
    position: "absolute",
    left: 0,
    top: 4,
    bottom: 4,
    width: 2,
    borderRadius: 1,
    backgroundColor: Colors.gold[400],
  },
  verseNumber: {
    fontFamily: "Inter_700Bold",
    color: Colors.brand[400],
    fontSize: 12,
    minWidth: 28,
    marginTop: 4,
    paddingLeft: 8,
  },
  verseText: {
    flex: 1,
  },
  chapterEnd: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    marginTop: 8,
  },
  chapterEndLine: {
    flex: 1,
    height: 1,
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  chapterEndText: {
    fontFamily: "Inter_400Regular",
    color: Colors.text.muted,
    fontSize: 12,
  },
  navGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingTop: 48,
    paddingBottom: 32,
    paddingHorizontal: 24,
  },
  navButtons: {
    flexDirection: "row",
    gap: 12,
  },
  chapterNavBtn: {
    flex: 1,
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  chapterNavBtnNext: {
    flex: 1,
    borderRadius: 18,
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    gap: 8,
  },
  chapterNavBtnDisabled: {
    opacity: 0.4,
  },
  chapterNavBlur: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    gap: 8,
  },
  chapterNavText: {
    fontFamily: "Inter_600SemiBold",
    color: Colors.text.primary,
    fontSize: 15,
  },
  chapterNavTextNext: {
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
    fontSize: 15,
    position: "relative",
    zIndex: 1,
  },
  chapterNavTextDisabled: {
    color: Colors.text.muted,
  },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  modalBlur: {
    padding: 28,
    paddingBottom: 48,
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignSelf: "center",
    marginBottom: 24,
  },
  modalVerseText: {
    fontFamily: "PlayfairDisplay_400Regular_Italic",
    color: Colors.text.secondary,
    fontSize: 16,
    lineHeight: 26,
    marginBottom: 8,
  },
  modalVerseRef: {
    fontFamily: "Inter_600SemiBold",
    color: Colors.brand[400],
    fontSize: 13,
  },
  modalDivider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.05)",
    marginVertical: 16,
  },
  colorRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingHorizontal: 20,
    marginBottom: 4,
  },
  colorBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "transparent",
  },
  colorBtnSelected: {
    borderColor: "#fff",
    transform: [{ scale: 1.1 }],
  },
  modalActions: {
    gap: 12,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.03)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
  },
  actionIconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  actionLabel: {
    fontFamily: "Inter_500Medium",
    color: Colors.text.primary,
    fontSize: 15,
    flex: 1,
  },
  // ── Loading / Error / Offline states ──────────────────
  stateContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
    gap: 16,
  },
  stateTitle: {
    fontFamily: "PlayfairDisplay_700Bold",
    color: Colors.text.primary,
    fontSize: 22,
    textAlign: "center",
  },
  stateText: {
    fontFamily: "Inter_400Regular",
    color: Colors.text.secondary,
    fontSize: 15,
    textAlign: "center",
    lineHeight: 24,
  },
  retryButton: {
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: Colors.brand[500],
    marginTop: 8,
  },
  retryText: {
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
    fontSize: 15,
  },
  // ── Settings Modal ───────────────────────────────────────
  settingsTitle: {
    fontFamily: "PlayfairDisplay_700Bold",
    color: Colors.text.primary,
    fontSize: 22,
    marginBottom: 24,
  },
  settingsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  settingsLabel: {
    fontFamily: "Inter_500Medium",
    color: Colors.text.primary,
    fontSize: 16,
  },
  fontSizeControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    backgroundColor: "rgba(255,255,255,0.05)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 16,
  },
  fontBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.05)",
  },
  fontSizeValue: {
    fontFamily: "Inter_600SemiBold",
    color: Colors.text.primary,
    fontSize: 16,
    width: 24,
    textAlign: "center",
  },
  fontFamilyControls: {
    flexDirection: "row",
    gap: 12,
  },
  fontTypeBtn: {
    flex: 1,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.03)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
  },
  fontTypeBtnActive: {
    backgroundColor: Colors.brand[500] + "20",
    borderColor: Colors.brand[500],
  },
  fontTypeText: {
    color: Colors.text.secondary,
    fontSize: 16,
  },
  fontTypeTextActive: {
    color: Colors.brand[400],
  },
});
