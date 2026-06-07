import React, { useState } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, ActivityIndicator, Share, Dimensions, KeyboardAvoidingView, Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown, FadeIn } from "react-native-reanimated";
import { Colors } from "@/constants/Colors";

const API_BASE = "http://192.168.0.8:4000";
const { width } = Dimensions.get("window");

type ContentMode = "prayer" | "devotional" | "reflection" | "motivation";

interface ModeConfig {
  key: ContentMode;
  label: string;
  icon: string;
  color: string;
  gradient: [string, string];
  placeholder: string;
  inputLabel: string;
  responseKey: string;
  endpoint: string;
  bodyKey: string;
}

const MODES: ModeConfig[] = [
  {
    key: "prayer",
    label: "Oración",
    icon: "hand-right-outline",
    color: "#8B5CF6",
    gradient: ["#6D28D9", "#4C1D95"],
    placeholder: "¿Sobre qué necesitas orar? (ej: sanidad, paz, familia...)",
    inputLabel: "Tema de oración",
    responseKey: "prayer",
    endpoint: "/api/prayer",
    bodyKey: "topic",
  },
  {
    key: "devotional",
    label: "Devocional",
    icon: "sunny-outline",
    color: "#F59E0B",
    gradient: ["#D97706", "#92400E"],
    placeholder: "Tema del devocional (ej: fe, gratitud, perdón...)",
    inputLabel: "Tema del día",
    responseKey: "devotional",
    endpoint: "/api/devotional",
    bodyKey: "topic",
  },
  {
    key: "reflection",
    label: "Reflexión",
    icon: "book-outline",
    color: "#10B981",
    gradient: ["#059669", "#064E3B"],
    placeholder: "Pasaje bíblico (ej: Juan 3:16, Salmos 23...)",
    inputLabel: "Pasaje a reflexionar",
    responseKey: "reflection",
    endpoint: "/api/reflection",
    bodyKey: "passage",
  },
  {
    key: "motivation",
    label: "Motivación",
    icon: "flash-outline",
    color: "#EF4444",
    gradient: ["#DC2626", "#7F1D1D"],
    placeholder: "¿Qué situación estás viviendo? (ej: ansiedad, duelo, soledad...)",
    inputLabel: "Tu situación",
    responseKey: "motivation",
    endpoint: "/api/motivation",
    bodyKey: "situation",
  },
];

export default function SpiritualScreen() {
  const [activeMode, setActiveMode] = useState<ContentMode>("devotional");
  const [input, setInput] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const mode = MODES.find(m => m.key === activeMode)!;

  const generate = async () => {
    setLoading(true);
    setResult("");
    setError("");
    try {
      const body: any = { [mode.bodyKey]: input.trim() || undefined };
      const res = await fetch(`${API_BASE}${mode.endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (data[mode.responseKey]) {
        setResult(data[mode.responseKey]);
      } else {
        setError(data.error || "Error desconocido.");
      }
    } catch (e: any) {
      setError("No se pudo conectar con el servidor.");
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    if (!result) return;
    await Share.share({
      message: result + "\n\n— BibliaAI 🙏",
    });
  };

  const handleModeChange = (key: ContentMode) => {
    setActiveMode(key);
    setResult("");
    setInput("");
    setError("");
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Background glow */}
      <View style={[styles.glow, { backgroundColor: mode.color + "22" }]} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <Animated.View entering={FadeInDown.duration(400)} style={styles.header}>
            <LinearGradient
              colors={mode.gradient}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={styles.headerIcon}
            >
              <Ionicons name={mode.icon as any} size={26} color="#fff" />
            </LinearGradient>
            <View style={styles.headerText}>
              <Text style={styles.headerTitle}>Espíritu y Vida</Text>
              <Text style={styles.headerSub}>Contenido espiritual con IA</Text>
            </View>
          </Animated.View>

          {/* Mode selector */}
          <Animated.View entering={FadeInDown.duration(400).delay(80)} style={styles.modeRow}>
            {MODES.map((m) => {
              const isActive = m.key === activeMode;
              return (
                <TouchableOpacity
                  key={m.key}
                  style={styles.modeBtn}
                  onPress={() => handleModeChange(m.key)}
                >
                  {isActive ? (
                    <LinearGradient
                      colors={m.gradient}
                      style={styles.modeBtnInner}
                      start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                    >
                      <Ionicons name={m.icon as any} size={18} color="#fff" />
                      <Text style={styles.modeLabelActive}>{m.label}</Text>
                    </LinearGradient>
                  ) : (
                    <View style={styles.modeBtnInner}>
                      <Ionicons name={m.icon as any} size={18} color={Colors.text.muted} />
                      <Text style={styles.modeLabel}>{m.label}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </Animated.View>

          {/* Input */}
          <Animated.View entering={FadeInDown.duration(400).delay(160)} style={styles.inputSection}>
            <Text style={styles.inputLabel}>{mode.inputLabel}</Text>
            <View style={styles.inputWrap}>
              <TextInput
                style={styles.textInput}
                placeholder={mode.placeholder}
                placeholderTextColor={Colors.text.muted}
                value={input}
                onChangeText={setInput}
                multiline
                maxLength={200}
              />
            </View>
          </Animated.View>

          {/* Generate button */}
          <Animated.View entering={FadeInDown.duration(400).delay(240)}>
            <TouchableOpacity
              onPress={generate}
              disabled={loading}
              style={styles.generateBtn}
            >
              <LinearGradient
                colors={mode.gradient}
                style={styles.generateGradient}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <Ionicons name="sparkles" size={18} color="#fff" />
                    <Text style={styles.generateText}>Generar {mode.label}</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          {/* Loading state */}
          {loading && (
            <Animated.View entering={FadeIn} style={styles.loadingCard}>
              <ActivityIndicator color={mode.color} size="large" />
              <Text style={[styles.loadingText, { color: mode.color }]}>
                Generando con IA...
              </Text>
            </Animated.View>
          )}

          {/* Error */}
          {!!error && (
            <Animated.View entering={FadeIn} style={styles.errorCard}>
              <Ionicons name="alert-circle-outline" size={20} color={Colors.semantic.error} />
              <Text style={styles.errorText}>{error}</Text>
            </Animated.View>
          )}

          {/* Result */}
          {!!result && !loading && (
            <Animated.View entering={FadeInDown.duration(500)} style={styles.resultCard}>
              <LinearGradient
                colors={[mode.color + "18", mode.color + "05"]}
                style={styles.resultGradient}
              >
                {/* Result header */}
                <View style={styles.resultHeader}>
                  <View style={[styles.resultDot, { backgroundColor: mode.color }]} />
                  <Text style={[styles.resultTitle, { color: mode.color }]}>{mode.label}</Text>
                  <TouchableOpacity onPress={handleShare} style={styles.shareBtn}>
                    <Ionicons name="share-outline" size={18} color={Colors.text.muted} />
                  </TouchableOpacity>
                </View>

                <Text style={styles.resultText}>{result}</Text>

                {/* Regenerate */}
                <TouchableOpacity onPress={generate} style={styles.regenBtn}>
                  <Ionicons name="refresh-outline" size={15} color={mode.color} />
                  <Text style={[styles.regenText, { color: mode.color }]}>Generar otro</Text>
                </TouchableOpacity>
              </LinearGradient>
            </Animated.View>
          )}

          {/* Empty state */}
          {!result && !loading && !error && (
            <Animated.View entering={FadeIn.delay(300)} style={styles.emptyState}>
              <Text style={styles.emptyIcon}>🕊️</Text>
              <Text style={styles.emptyTitle}>Listo para inspirarte</Text>
              <Text style={styles.emptySubtitle}>
                Selecciona un tipo de contenido y opcionalmente escribe un tema. La IA generará algo personalizado para ti con base en la Biblia.
              </Text>
            </Animated.View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark[900] },
  flex: { flex: 1 },
  glow: {
    position: "absolute",
    top: -100,
    right: -80,
    width: 300,
    height: 300,
    borderRadius: 150,
    opacity: 0.5,
  },
  content: { padding: 20, paddingBottom: 120, gap: 20 },

  // Header
  header: { flexDirection: "row", alignItems: "center", gap: 14, paddingTop: 4 },
  headerIcon: {
    width: 52, height: 52, borderRadius: 16,
    alignItems: "center", justifyContent: "center",
  },
  headerText: { flex: 1 },
  headerTitle: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 24, color: "#fff",
  },
  headerSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 13, color: Colors.text.muted, marginTop: 2,
  },

  // Mode selector
  modeRow: { flexDirection: "row", gap: 8 },
  modeBtn: {
    flex: 1, borderRadius: 14, overflow: "hidden",
    borderWidth: 1, borderColor: "rgba(255,255,255,0.07)",
    backgroundColor: "rgba(255,255,255,0.03)",
  },
  modeBtnInner: {
    paddingVertical: 10, alignItems: "center", gap: 4,
  },
  modeLabel: {
    fontFamily: "Inter_500Medium", fontSize: 11, color: Colors.text.muted,
  },
  modeLabelActive: {
    fontFamily: "Inter_600SemiBold", fontSize: 11, color: "#fff",
  },

  // Input
  inputSection: { gap: 8 },
  inputLabel: {
    fontFamily: "Inter_600SemiBold", fontSize: 13,
    color: Colors.text.secondary, marginLeft: 2,
  },
  inputWrap: {
    borderRadius: 16, borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    backgroundColor: "rgba(255,255,255,0.04)",
  },
  textInput: {
    fontFamily: "Inter_400Regular", fontSize: 15,
    color: Colors.text.primary, padding: 16,
    minHeight: 80, textAlignVertical: "top",
  },

  // Generate
  generateBtn: { borderRadius: 18, overflow: "hidden" },
  generateGradient: {
    flexDirection: "row", alignItems: "center",
    justifyContent: "center", gap: 10,
    paddingVertical: 17,
  },
  generateText: {
    fontFamily: "Inter_700Bold", fontSize: 16, color: "#fff",
  },

  // Loading
  loadingCard: {
    alignItems: "center", gap: 12,
    paddingVertical: 32,
  },
  loadingText: {
    fontFamily: "Inter_500Medium", fontSize: 14,
  },

  // Error
  errorCard: {
    flexDirection: "row", alignItems: "center", gap: 10,
    backgroundColor: "rgba(248, 113, 113, 0.1)",
    borderWidth: 1, borderColor: "rgba(248,113,113,0.2)",
    borderRadius: 14, padding: 14,
  },
  errorText: {
    fontFamily: "Inter_400Regular", fontSize: 14,
    color: Colors.semantic.error, flex: 1,
  },

  // Result
  resultCard: { borderRadius: 20, overflow: "hidden", borderWidth: 1, borderColor: "rgba(255,255,255,0.06)" },
  resultGradient: { padding: 20, gap: 16 },
  resultHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  resultDot: { width: 8, height: 8, borderRadius: 4 },
  resultTitle: { fontFamily: "Inter_700Bold", fontSize: 14, flex: 1, textTransform: "uppercase", letterSpacing: 1 },
  shareBtn: { padding: 4 },
  resultText: {
    fontFamily: "Inter_400Regular", fontSize: 15.5,
    color: Colors.text.primary, lineHeight: 26,
  },
  regenBtn: {
    flexDirection: "row", alignItems: "center", gap: 6,
    alignSelf: "flex-start",
    paddingHorizontal: 12, paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  regenText: { fontFamily: "Inter_500Medium", fontSize: 13 },

  // Empty
  emptyState: { alignItems: "center", paddingVertical: 32, gap: 12 },
  emptyIcon: { fontSize: 48 },
  emptyTitle: {
    fontFamily: "Inter_600SemiBold", fontSize: 18, color: Colors.text.secondary,
  },
  emptySubtitle: {
    fontFamily: "Inter_400Regular", fontSize: 14,
    color: Colors.text.muted, textAlign: "center", lineHeight: 22,
    paddingHorizontal: 16,
  },
});
