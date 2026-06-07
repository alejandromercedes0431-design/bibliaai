import React, { useState, useRef, useEffect } from "react";
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  KeyboardAvoidingView, Platform, StyleSheet, Dimensions,
  ActivityIndicator, Keyboard, Share,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { useUserStore } from "@/store";

const { width } = Dimensions.get("window");
import Constants from "expo-constants";
const API_BASE = "http://192.168.0.6:4000";

const C = {
  bg:          "#06040A",
  card:        "rgba(19, 14, 31, 0.9)",
  border:      "rgba(255, 255, 255, 0.08)",
  textPrimary: "#FFFFFF",
  textSecond:  "#B8B3C4",
  textMuted:   "#7D768A",
  brand:       "#6C5CE7",
  brandLight:  "#C084FC",
  headerBg:    "#0D0A14",
};

// ─── Chat Tab ─────────────────────────────────────────────────────────
interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  context?: any[];
}

function ChatTab() {
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [messages, setMessages] = useState<Message[]>([{
    id: "intro",
    role: "assistant",
    content: "¡Hola! Soy BibliaAI 🙏\n\nEstoy aquí para responder tus preguntas sobre la Biblia, explicar versículos o ayudarte a reflexionar sobre la Palabra. ¿En qué te puedo ayudar hoy?"
  }]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);
  const { deviceId } = useUserStore();

  useEffect(() => {
    setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
  }, [messages]);

  useEffect(() => {
    const show = Keyboard.addListener("keyboardWillShow", () => setKeyboardVisible(true));
    const hide = Keyboard.addListener("keyboardWillHide", () => setKeyboardVisible(false));
    const showA = Keyboard.addListener("keyboardDidShow", () => setKeyboardVisible(true));
    const hideA = Keyboard.addListener("keyboardDidHide", () => setKeyboardVisible(false));
    return () => { show.remove(); hide.remove(); showA.remove(); hideA.remove(); };
  }, []);

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;
    
    const userMsg: Message = { id: Date.now().toString(), role: "user", content: input.trim() };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/chat`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "x-api-key": "biblia-ai-secret-key-2026",
          "x-device-id": deviceId
        },
        body: JSON.stringify({ message: userMsg.content }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: res.ok ? data.reply : "⚠️ Error: " + (data.error || "Desconocido"),
        context: data.contextUsed,
      }]);
    } catch {
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "⚠️ No se pudo conectar al servidor.",
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView
        ref={scrollViewRef}
        style={s.flex}
        contentContainerStyle={s.chatContent}
        showsVerticalScrollIndicator={false}
      >
        {messages.map((msg) => (
          <View key={msg.id} style={msg.role === "user" ? s.userRow : s.aiRow}>
            {msg.role === "assistant" && (
              <View style={s.aiAvatar}><Ionicons name="sparkles" size={13} color="#fff" /></View>
            )}
            <View style={[s.bubble, msg.role === "user" ? s.userBubble : s.aiBubble, { maxWidth: width * 0.78 }]}>
              <Text style={msg.role === "user" ? s.userText : s.aiText}>{msg.content}</Text>
              {msg.context && msg.context.length > 0 && (
                <View style={s.citationsBox}>
                  <Text style={s.citationsTitle}>📖 Versículos consultados:</Text>
                  {msg.context.slice(0, 3).map((ctx: any, i: number) => (
                    <Text key={i} style={s.citation} numberOfLines={2}>
                      • Cap {ctx.chapter}:{ctx.verse} — "{ctx.text}"
                    </Text>
                  ))}
                </View>
              )}
            </View>
          </View>
        ))}
        {isLoading && (
          <View style={s.aiRow}>
            <View style={s.aiAvatar}><Ionicons name="sparkles" size={13} color="#fff" /></View>
            <View style={[s.bubble, s.aiBubble, s.loadingBubble]}>
              <ActivityIndicator color={C.brandLight} size="small" />
              <Text style={[s.aiText, { marginLeft: 8, fontSize: 13 }]}>Buscando en la Biblia...</Text>
            </View>
          </View>
        )}
      </ScrollView>

      {messages.length === 1 && (
        <View style={{ flexGrow: 0 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}
            contentContainerStyle={s.suggestions} style={{ maxHeight: 50 }}>
            {["¿Qué dice sobre el amor?", "Explica Juan 3:16", "¿Cómo enfrentar el miedo?", "¿Qué son los Salmos?"].map(s2 => (
              <TouchableOpacity key={s2} style={s.suggestion} onPress={() => setInput(s2)}>
                <Text style={s.suggestionText}>{s2}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      <View style={[s.inputBar, !keyboardVisible && s.inputBarWithTabs]}>
        <TextInput
          style={s.textInput}
          placeholder="Pregunta sobre la Biblia..."
          placeholderTextColor={C.textMuted}
          value={input}
          onChangeText={setInput}
          multiline
          maxLength={400}
          onSubmitEditing={sendMessage}
        />
        <TouchableOpacity
          style={[s.sendBtn, (!input.trim() || isLoading) && s.sendBtnDisabled]}
          onPress={sendMessage}
          disabled={!input.trim() || isLoading}
        >
          <Ionicons name="send" size={17} color="#fff" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

// ─── Spiritual Tab ────────────────────────────────────────────────────
type ContentMode = "prayer" | "devotional" | "reflection" | "motivation";
interface ModeConfig {
  key: ContentMode; label: string; icon: string;
  color: string; gradient: [string, string];
  placeholder: string; inputLabel: string;
  responseKey: string; endpoint: string; bodyKey: string;
}
const MODES: ModeConfig[] = [
  { key: "prayer",     label: "Oración",     icon: "hand-right-outline", color: "#8B5CF6", gradient: ["#6D28D9","#4C1D95"], placeholder: "Tema de oración (ej: sanidad, paz, familia...)", inputLabel: "Tema", responseKey: "prayer",     endpoint: "/api/prayer",     bodyKey: "topic"     },
  { key: "devotional", label: "Devocional",  icon: "sunny-outline",      color: "#F59E0B", gradient: ["#D97706","#92400E"], placeholder: "Tema del devocional (ej: fe, gratitud...)",       inputLabel: "Tema", responseKey: "devotional", endpoint: "/api/devotional", bodyKey: "topic"     },
  { key: "reflection", label: "Reflexión",   icon: "book-outline",       color: "#10B981", gradient: ["#059669","#064E3B"], placeholder: "Pasaje bíblico (ej: Juan 3:16, Salmos 23...)",    inputLabel: "Pasaje", responseKey: "reflection", endpoint: "/api/reflection", bodyKey: "passage"   },
  { key: "motivation", label: "Motivación",  icon: "flash-outline",      color: "#EF4444", gradient: ["#DC2626","#7F1D1D"], placeholder: "Tu situación (ej: ansiedad, soledad...)",          inputLabel: "Situación", responseKey: "motivation", endpoint: "/api/motivation", bodyKey: "situation" },
];

function SpiritualTab() {
  const [activeMode, setActiveMode] = useState<ContentMode>("devotional");
  const [input, setInput] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const mode = MODES.find(m => m.key === activeMode)!;
  const { deviceId } = useUserStore();

  const generate = async () => {
    setLoading(true); setResult(""); setError("");
    try {
      const res = await fetch(`${API_BASE}${mode.endpoint}`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "x-api-key": "biblia-ai-secret-key-2026",
          "x-device-id": deviceId
        },
        body: JSON.stringify({ [mode.bodyKey]: input.trim() || undefined }),
      });
      const data = await res.json();
      if (data[mode.responseKey]) setResult(data[mode.responseKey]);
      else setError(data.error || "Error desconocido.");
    } catch { setError("No se pudo conectar con el servidor."); }
    finally { setLoading(false); }
  };

  const handleModeChange = (key: ContentMode) => {
    setActiveMode(key); setResult(""); setInput(""); setError("");
  };

  return (
    <ScrollView style={s.flex} contentContainerStyle={s.spiritContent}
      showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

      {/* Mode selector */}
      <View style={s.modeRow}>
        {MODES.map(m => {
          const isActive = m.key === activeMode;
          return (
            <TouchableOpacity key={m.key} style={[s.modeBtn, isActive && { borderColor: m.color + "66" }]}
              onPress={() => handleModeChange(m.key)}>
              {isActive
                ? <LinearGradient colors={m.gradient} style={s.modeBtnInner} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
                    <Ionicons name={m.icon as any} size={17} color="#fff" />
                    <Text style={s.modeLabelActive}>{m.label}</Text>
                  </LinearGradient>
                : <View style={s.modeBtnInner}>
                    <Ionicons name={m.icon as any} size={17} color={C.textMuted} />
                    <Text style={s.modeLabel}>{m.label}</Text>
                  </View>
              }
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Input */}
      <View style={s.spiritInputWrap}>
        <Text style={s.spiritInputLabel}>{mode.inputLabel} <Text style={s.optional}>(opcional)</Text></Text>
        <TextInput
          style={s.spiritInput}
          placeholder={mode.placeholder}
          placeholderTextColor={C.textMuted}
          value={input}
          onChangeText={setInput}
          multiline
          maxLength={200}
        />
      </View>

      {/* Generate */}
      <TouchableOpacity onPress={generate} disabled={loading} style={s.genBtn}>
        <LinearGradient colors={mode.gradient} style={s.genGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
          {loading
            ? <ActivityIndicator color="#fff" />
            : <><Ionicons name="sparkles" size={17} color="#fff" /><Text style={s.genText}>Generar {mode.label}</Text></>
          }
        </LinearGradient>
      </TouchableOpacity>

      {/* Error */}
      {!!error && (
        <View style={s.errorCard}>
          <Ionicons name="alert-circle-outline" size={18} color="#F87171" />
          <Text style={s.errorText}>{error}</Text>
        </View>
      )}

      {/* Result */}
      {!!result && !loading && (
        <Animated.View entering={FadeInDown.duration(400)} style={[s.resultCard, { borderColor: mode.color + "33" }]}>
          <View style={s.resultHeader}>
            <View style={[s.dot, { backgroundColor: mode.color }]} />
            <Text style={[s.resultTitle, { color: mode.color }]}>{mode.label}</Text>
            <TouchableOpacity onPress={() => Share.share({ message: result + "\n\n— BibliaAI 🙏" })} style={s.shareBtn}>
              <Ionicons name="share-outline" size={17} color={C.textMuted} />
            </TouchableOpacity>
          </View>
          <Text style={s.resultText}>{result}</Text>
          <TouchableOpacity onPress={generate} style={[s.regenBtn, { backgroundColor: mode.color + "18" }]}>
            <Ionicons name="refresh-outline" size={14} color={mode.color} />
            <Text style={[s.regenText, { color: mode.color }]}>Generar otro</Text>
          </TouchableOpacity>
        </Animated.View>
      )}

      {/* Empty */}
      {!result && !loading && !error && (
        <View style={s.emptyState}>
          <Text style={s.emptyIcon}>🕊️</Text>
          <Text style={s.emptyTitle}>Escoge un tipo y genera</Text>
          <Text style={s.emptySubtitle}>La IA creará contenido personalizado basado en la Biblia Reina Valera 1960.</Text>
        </View>
      )}
    </ScrollView>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────
type Tab = "chat" | "spiritual";

export default function AiChatScreen() {
  const [activeTab, setActiveTab] = useState<Tab>("chat");

  return (
    <SafeAreaView style={s.container} edges={["top"]}>
      {/* Header */}
      <View style={s.header}>
        <View style={s.headerIcon}>
          <Ionicons name="sparkles" size={18} color="#fff" />
        </View>
        <View style={s.flex}>
          <Text style={s.headerTitle}>BibliaAI</Text>
          <Text style={s.headerSub}>Powered by Groq</Text>
        </View>
      </View>

      {/* Internal tab switcher */}
      <View style={s.tabSwitcher}>
        <TouchableOpacity style={[s.tabSwitch, activeTab === "chat" && s.tabSwitchActive]}
          onPress={() => setActiveTab("chat")}>
          <Ionicons name="chatbubble-outline" size={14} color={activeTab === "chat" ? "#fff" : C.textMuted} />
          <Text style={[s.tabSwitchText, activeTab === "chat" && s.tabSwitchTextActive]}>Chat bíblico</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[s.tabSwitch, activeTab === "spiritual" && s.tabSwitchActive]}
          onPress={() => setActiveTab("spiritual")}>
          <Ionicons name="sunny-outline" size={14} color={activeTab === "spiritual" ? "#fff" : C.textMuted} />
          <Text style={[s.tabSwitchText, activeTab === "spiritual" && s.tabSwitchTextActive]}>Espiritual</Text>
        </TouchableOpacity>
      </View>

      {activeTab === "chat" ? <ChatTab /> : <SpiritualTab />}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  flex:       { flex: 1 },
  container:  { flex: 1, backgroundColor: C.bg },

  // Header
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 20,
    paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.border,
    backgroundColor: C.headerBg, gap: 12 },
  headerIcon: { width: 36, height: 36, borderRadius: 11, backgroundColor: C.brand,
    alignItems: "center", justifyContent: "center" },
  headerTitle: { fontFamily: "Inter_600SemiBold", fontSize: 17, color: C.textPrimary },
  headerSub:   { fontFamily: "Inter_400Regular", fontSize: 11, color: C.textMuted, marginTop: 1 },

  // Tab switcher
  tabSwitcher: { flexDirection: "row", margin: 12, backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 14, padding: 4, borderWidth: 1, borderColor: C.border },
  tabSwitch: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 6, paddingVertical: 9, borderRadius: 11 },
  tabSwitchActive: { backgroundColor: C.brand },
  tabSwitchText: { fontFamily: "Inter_500Medium", fontSize: 13, color: C.textMuted },
  tabSwitchTextActive: { color: "#fff", fontFamily: "Inter_600SemiBold" },

  // Chat
  chatContent: { padding: 16, paddingBottom: 120, gap: 16 },
  userRow:  { flexDirection: "row", justifyContent: "flex-end" },
  aiRow:    { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  aiAvatar: { width: 28, height: 28, borderRadius: 14, backgroundColor: C.brand,
    alignItems: "center", justifyContent: "center", marginTop: 2 },
  bubble:     { padding: 14, borderRadius: 20 },
  userBubble: { backgroundColor: C.brand, borderBottomRightRadius: 4 },
  aiBubble:   { backgroundColor: C.card, borderTopLeftRadius: 4, borderWidth: 1,
    borderColor: C.border, flex: 1 },
  loadingBubble: { flexDirection: "row", alignItems: "center", paddingVertical: 16 },
  userText: { fontFamily: "Inter_400Regular", fontSize: 15, lineHeight: 22, color: "#fff" },
  aiText:   { fontFamily: "Inter_400Regular", fontSize: 15, lineHeight: 23, color: C.textSecond },
  citationsBox: { marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.06)" },
  citationsTitle: { fontFamily: "Inter_500Medium", fontSize: 11, color: C.textMuted, marginBottom: 4 },
  citation: { fontFamily: "Inter_400Regular", fontSize: 11, color: "rgba(184,179,196,0.6)",
    fontStyle: "italic", marginBottom: 3 },
  suggestions: { paddingHorizontal: 16, paddingBottom: 12, gap: 8, alignItems: "center" },
  suggestion: { backgroundColor: "rgba(108,92,231,0.15)", borderWidth: 1,
    borderColor: "rgba(108,92,231,0.3)", borderRadius: 20, paddingHorizontal: 14,
    paddingVertical: 8, alignSelf: "center" },
  suggestionText: { fontFamily: "Inter_400Regular", fontSize: 13, color: "#C084FC" },
  inputBar: { flexDirection: "row", alignItems: "flex-end", paddingHorizontal: 16,
    paddingTop: 12, paddingBottom: 16, backgroundColor: "rgba(13,10,20,0.95)",
    borderTopWidth: 1, borderTopColor: C.border, gap: 10 },
  inputBarWithTabs: { paddingBottom: Platform.OS === "ios" ? 100 : 80 },
  textInput: { flex: 1, backgroundColor: "rgba(19,14,31,0.9)", borderWidth: 1,
    borderColor: C.border, borderRadius: 22, paddingHorizontal: 18, paddingTop: 13,
    paddingBottom: 13, color: C.textPrimary, fontFamily: "Inter_400Regular",
    fontSize: 15, maxHeight: 120 },
  sendBtn:         { width: 46, height: 46, borderRadius: 23, backgroundColor: C.brand,
    alignItems: "center", justifyContent: "center" },
  sendBtnDisabled: { opacity: 0.4 },

  // Spiritual
  spiritContent: { padding: 16, paddingBottom: 120, gap: 16 },
  modeRow: { flexDirection: "row", gap: 8 },
  modeBtn: { flex: 1, borderRadius: 14, overflow: "hidden", borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)", backgroundColor: "rgba(255,255,255,0.03)" },
  modeBtnInner: { paddingVertical: 10, alignItems: "center", gap: 4 },
  modeLabel:       { fontFamily: "Inter_500Medium", fontSize: 11, color: C.textMuted },
  modeLabelActive: { fontFamily: "Inter_600SemiBold", fontSize: 11, color: "#fff" },
  spiritInputWrap: { gap: 6 },
  spiritInputLabel: { fontFamily: "Inter_600SemiBold", fontSize: 13, color: C.textSecond, marginLeft: 2 },
  optional: { fontFamily: "Inter_400Regular", color: C.textMuted, fontSize: 12 },
  spiritInput: { fontFamily: "Inter_400Regular", fontSize: 15, color: C.textPrimary,
    backgroundColor: "rgba(255,255,255,0.04)", borderWidth: 1, borderColor: C.border,
    borderRadius: 16, padding: 16, minHeight: 72, textAlignVertical: "top" },
  genBtn: { borderRadius: 18, overflow: "hidden" },
  genGradient: { flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 10, paddingVertical: 16 },
  genText: { fontFamily: "Inter_700Bold", fontSize: 16, color: "#fff" },
  errorCard: { flexDirection: "row", alignItems: "center", gap: 10,
    backgroundColor: "rgba(248,113,113,0.1)", borderWidth: 1, borderColor: "rgba(248,113,113,0.2)",
    borderRadius: 14, padding: 14 },
  errorText: { fontFamily: "Inter_400Regular", fontSize: 14, color: "#F87171", flex: 1 },
  resultCard: { borderRadius: 20, borderWidth: 1, backgroundColor: "rgba(255,255,255,0.02)",
    padding: 20, gap: 14 },
  resultHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  resultTitle: { fontFamily: "Inter_700Bold", fontSize: 12, flex: 1, textTransform: "uppercase", letterSpacing: 1 },
  shareBtn: { padding: 4 },
  resultText: { fontFamily: "Inter_400Regular", fontSize: 15.5, color: C.textPrimary, lineHeight: 26 },
  regenBtn: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start",
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  regenText: { fontFamily: "Inter_500Medium", fontSize: 13 },
  emptyState: { alignItems: "center", paddingVertical: 28, gap: 10 },
  emptyIcon: { fontSize: 40 },
  emptyTitle: { fontFamily: "Inter_600SemiBold", fontSize: 16, color: C.textSecond },
  emptySubtitle: { fontFamily: "Inter_400Regular", fontSize: 13, color: C.textMuted,
    textAlign: "center", lineHeight: 20, paddingHorizontal: 20 },
});
