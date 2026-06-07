import React from "react";
import { View, Text, TouchableOpacity, ScrollView, Switch, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Colors } from "@/constants/Colors";
import { useUserStore, useFavoritesStore, useProgressStore } from "@/store";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { scheduleAllNotifications, cancelAllNotifications } from "@/services/NotificationService";
import { router } from "expo-router";

const VERSIONS = ["RVR1960", "NVI", "LBLA", "DHH", "RVA2015"];
const FONT_SIZES = [14, 16, 18, 20, 22];

export default function ProfileScreen() {
  const { user, settings, updateSettings, logout } = useUserStore();
  const { favorites } = useFavoritesStore();
  const { streak, chaptersRead, notificationsEnabled, setNotificationsEnabled } = useProgressStore();

  const handleToggleNotifications = async (val: boolean) => {
    setNotificationsEnabled(val);
    if (val) {
      await scheduleAllNotifications(8, 0); // 8:00 AM by default
    } else {
      await cancelAllNotifications();
    }
  };

  return (
    <View style={styles.container}>
      <AnimatedBackground />
      <SafeAreaView edges={["top"]} style={styles.flex1}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* ── Avatar / Banner ─────────────────── */}
          <Animated.View entering={FadeInDown.duration(600).delay(100)}>
            <View style={styles.bannerContainer}>
              <BlurView intensity={30} tint="dark" style={StyleSheet.absoluteFill} />
              <LinearGradient
                colors={["rgba(91, 66, 255, 0.3)", "rgba(43, 22, 184, 0.05)"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.bannerContent}
              >
                <View style={styles.avatarWrapper}>
                  <Ionicons name="person" size={40} color="#fff" />
                </View>
                <Text style={styles.userName}>
                  {user?.name ?? "Explorador Bíblico"}
                </Text>
                <Text style={styles.userEmail}>
                  {user?.email ?? "Accede para sincronizar"}
                </Text>

                {/* Stats */}
                <View style={styles.statsContainer}>
                  {[
                    { label: "Favoritos", value: favorites.length },
                    { label: "Racha 🔥",  value: streak },
                    { label: "Capítulos", value: chaptersRead },
                  ].map((stat) => (
                    <View key={stat.label} style={styles.statItem}>
                      <Text style={styles.statValue}>{stat.value}</Text>
                      <Text style={styles.statLabel}>{stat.label}</Text>
                    </View>
                  ))}
                </View>
              </LinearGradient>
            </View>
          </Animated.View>

          {/* ── Versión de la Biblia ─────────────── */}
          <Animated.View entering={FadeInDown.duration(600).delay(200)}>
            <SectionTitle title="Versión de la Biblia" />
            <View style={styles.chipsContainer}>
              {VERSIONS.map((v) => {
                const isActive = settings.version === v;
                return (
                  <TouchableOpacity
                    key={v}
                    onPress={() => updateSettings({ version: v })}
                    style={[styles.chip, isActive && styles.chipActive]}
                  >
                    {isActive ? (
                      <LinearGradient
                        colors={Colors.Gradients?.brand ?? ["#5B42FF", "#2B16B8"]}
                        style={StyleSheet.absoluteFill}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                      />
                    ) : (
                      <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
                    )}
                    <Text style={[styles.chipText, isActive && styles.chipTextActive]}>
                      {v}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Animated.View>

          {/* ── Tamaño de fuente ─────────────────── */}
          <Animated.View entering={FadeInDown.duration(600).delay(300)}>
            <SectionTitle title="Tamaño de texto" />
            <View style={styles.fontSizesContainer}>
              {FONT_SIZES.map((size) => {
                const isActive = settings.fontSize === size;
                return (
                  <TouchableOpacity
                    key={size}
                    onPress={() => updateSettings({ fontSize: size })}
                    style={[styles.fontSizeButton, isActive && styles.fontSizeButtonActive]}
                  >
                    {isActive ? (
                      <LinearGradient
                        colors={Colors.Gradients?.brand ?? ["#5B42FF", "#2B16B8"]}
                        style={StyleSheet.absoluteFill}
                      />
                    ) : (
                      <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
                    )}
                    <Text style={[styles.fontSizeText, { fontSize: size - 4 }, isActive && styles.fontSizeTextActive]}>
                      {size}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Animated.View>

          {/* ── Tipografía ───────────────────────── */}
          <Animated.View entering={FadeInDown.duration(600).delay(400)}>
            <SectionTitle title="Tipografía de lectura" />
            <View style={styles.typographyContainer}>
              {(["serif", "sans"] as const).map((f) => {
                const isActive = settings.fontFamily === f;
                return (
                  <TouchableOpacity
                    key={f}
                    onPress={() => updateSettings({ fontFamily: f })}
                    style={[styles.typographyButton, isActive && styles.typographyButtonActive]}
                  >
                    <BlurView intensity={isActive ? 40 : 20} tint="dark" style={styles.typographyBlur}>
                      <Text
                        style={[
                          styles.typographyPreview,
                          { fontFamily: f === "serif" ? "PlayfairDisplay_700Bold" : "Inter_700Bold" }
                        ]}
                      >
                        Aa
                      </Text>
                      <Text style={styles.typographyLabel}>
                        {f === "serif" ? "Serif clásica" : "Sans moderna"}
                      </Text>
                    </BlurView>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Animated.View>

          {/* ── Recordatorio diario ──────────────── */}
          <Animated.View entering={FadeInDown.duration(600).delay(500)}>
            <SectionTitle title="Recordatorio diario" />
            <View style={styles.reminderContainer}>
              <BlurView intensity={30} tint="dark" style={styles.reminderBlur}>
                <View style={styles.flex1}>
                  <Text style={styles.reminderTitle}>
                    <Ionicons name="notifications-outline" size={16} color={Colors.text.primary} /> Notificación diaria
                  </Text>
                  <Text style={styles.reminderSubtitle}>
                    Versículo del día cada mañana
                  </Text>
                </View>
                <Switch
                  value={notificationsEnabled}
                  onValueChange={handleToggleNotifications}
                  trackColor={{ false: "rgba(255,255,255,0.1)", true: Colors.brand[500] }}
                  thumbColor={notificationsEnabled ? "#fff" : Colors.text.muted}
                />
              </BlurView>
            </View>
          </Animated.View>



          {/* ── Donaciones ───────────────────────── */}
          <Animated.View entering={FadeInDown.duration(600).delay(550)}>
            <TouchableOpacity 
              style={styles.donationButton}
              activeOpacity={0.8}
              onPress={() => router.push("/donations")}
            >
              <LinearGradient
                colors={["rgba(244, 63, 94, 0.15)", "rgba(225, 29, 72, 0.05)"]}
                style={StyleSheet.absoluteFill}
              />
              <View style={[StyleSheet.absoluteFill, styles.donationBorder]} />
              <Ionicons name="heart" size={20} color="#F43F5E" />
              <View style={styles.donationTextWrap}>
                <Text style={styles.donationTitle}>Apoyar el Proyecto</Text>
                <Text style={styles.donationDesc}>Donación voluntaria para servidores IA</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color="#F43F5E" />
            </TouchableOpacity>
          </Animated.View>

          {/* ── Cerrar sesión ────────────────────── */}
          {user && (
            <Animated.View entering={FadeInDown.duration(600).delay(600)}>
              <TouchableOpacity onPress={logout} style={styles.logoutButton}>
                <BlurView intensity={20} tint="dark" style={styles.logoutBlur}>
                  <Text style={styles.logoutText}>
                    Cerrar sesión
                  </Text>
                </BlurView>
              </TouchableOpacity>
            </Animated.View>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function SectionTitle({ title }: { title: string }) {
  return (
    <Text style={styles.sectionTitle}>
      {title}
    </Text>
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
  scrollContent: {
    paddingBottom: 120,
    paddingTop: 16,
  },
  bannerContainer: {
    marginHorizontal: 24,
    borderRadius: 32,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  bannerContent: {
    padding: 32,
    alignItems: "center",
  },
  avatarWrapper: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  userName: {
    fontFamily: "PlayfairDisplay_700Bold",
    color: "#fff",
    fontSize: 24,
  },
  userEmail: {
    fontFamily: "Inter_400Regular",
    color: Colors.brand[200],
    fontSize: 14,
    marginTop: 4,
  },
  statsContainer: {
    flexDirection: "row",
    width: "100%",
    justifyContent: "space-around",
    marginTop: 24,
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.1)",
  },
  statItem: {
    alignItems: "center",
  },
  statValue: {
    fontFamily: "Inter_700Bold",
    color: "#fff",
    fontSize: 24,
  },
  statLabel: {
    fontFamily: "Inter_400Regular",
    color: Colors.brand[200],
    fontSize: 12,
    marginTop: 4,
  },
  sectionTitle: {
    fontFamily: "Inter_600SemiBold",
    color: Colors.text.muted,
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginHorizontal: 28,
    marginTop: 32,
    marginBottom: 16,
  },
  chipsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: 24,
    gap: 12,
  },
  chip: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
  },
  chipActive: {
    borderColor: "transparent",
  },
  chipText: {
    fontFamily: "Inter_600SemiBold",
    color: Colors.text.secondary,
    fontSize: 14,
    position: "relative",
    zIndex: 1,
  },
  chipTextActive: {
    color: "#fff",
  },
  fontSizesContainer: {
    flexDirection: "row",
    marginHorizontal: 24,
    gap: 8,
  },
  fontSizeButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
  },
  fontSizeButtonActive: {
    borderColor: "transparent",
  },
  fontSizeText: {
    fontFamily: "Inter_600SemiBold",
    color: Colors.text.secondary,
    position: "relative",
    zIndex: 1,
  },
  fontSizeTextActive: {
    color: "#fff",
  },
  typographyContainer: {
    flexDirection: "row",
    marginHorizontal: 24,
    gap: 16,
  },
  typographyButton: {
    flex: 1,
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
  },
  typographyButtonActive: {
    borderColor: Colors.brand[400],
  },
  typographyBlur: {
    paddingVertical: 24,
    alignItems: "center",
    gap: 8,
  },
  typographyPreview: {
    color: Colors.text.primary,
    fontSize: 24,
  },
  typographyLabel: {
    fontFamily: "Inter_400Regular",
    color: Colors.text.secondary,
    fontSize: 13,
  },
  reminderContainer: {
    marginHorizontal: 24,
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
  },
  reminderBlur: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  reminderTitle: {
    fontFamily: "Inter_600SemiBold",
    color: Colors.text.primary,
    fontSize: 15,
  },
  reminderSubtitle: {
    fontFamily: "Inter_400Regular",
    color: Colors.text.secondary,
    fontSize: 13,
    marginTop: 4,
  },
  logoutButton: {
    marginHorizontal: 24,
    marginTop: 32,
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(244, 67, 54, 0.2)",
  },
  logoutBlur: {
    paddingVertical: 16,
    alignItems: "center",
  },
  logoutText: {
    fontFamily: "Inter_600SemiBold",
    color: "#F44336",
    fontSize: 15,
  },
  donationButton: {
    marginHorizontal: 24,
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 30,
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 12,
  },
  donationBorder: {
    borderWidth: 1,
    borderColor: "rgba(244, 63, 94, 0.3)",
    borderRadius: 16,
  },
  donationTextWrap: {
    flex: 1,
  },
  donationTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: "#fff",
    marginBottom: 2,
  },
  donationDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: "rgba(255,255,255,0.6)",
  },
});
