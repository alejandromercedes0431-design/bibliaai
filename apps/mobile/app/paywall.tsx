import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions, Linking } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown, FadeIn } from "react-native-reanimated";
import { router } from "expo-router";
import { useUserStore } from "@/store";
import { Colors } from "@/constants/Colors";

const { width } = Dimensions.get("window");

const BENEFITS = [
  { icon: "sparkles", title: "IA Ilimitada", desc: "Preguntas infinitas, devocionales y oraciones sin límite diario." },
  { icon: "volume-high", title: "Modo Audio Completo", desc: "Escucha capítulos y devocionales con voces naturales." },
  { icon: "color-wand", title: "Sin Anuncios", desc: "Experiencia pura de lectura, cero distracciones." },
  { icon: "image", title: "Fondos Exclusivos", desc: "Colección premium de paisajes para compartir versículos." },
];

export default function PaywallScreen() {
  const { setPlan } = useUserStore();
  const [selectedPlan, setSelectedPlan] = useState<"anual" | "mensual">("anual");

  const handleSubscribe = async () => {
    // ⚠️ TODO: Aquí integraremos react-native-purchases (RevenueCat)
    // para procesar el pago oficial con Apple/Google (In-App Purchases).
    // Por ahora, simulamos que el pago en la tienda fue exitoso.
    
    setTimeout(() => {
      setPlan("premium");
      alert(`¡Suscripción ${selectedPlan} exitosa! Bienvenido a BibliaAI Pro 🎉`);
      router.back();
    }, 1500);
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#130D26", "#06040A"]}
        style={StyleSheet.absoluteFill}
      />
      
      <SafeAreaView style={styles.flex1} edges={["top", "bottom"]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
            <Ionicons name="close" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <Animated.View entering={FadeInDown.duration(600).delay(100)} style={styles.hero}>
            <View style={styles.proBadge}>
              <Ionicons name="star" size={14} color="#FBBF24" />
              <Text style={styles.proText}>PRO</Text>
            </View>
            <Text style={styles.title}>BibliaAI <Text style={{ color: "#C084FC" }}>Pro</Text></Text>
            <Text style={styles.subtitle}>Desbloquea el poder completo de la Palabra y la Inteligencia Artificial.</Text>
          </Animated.View>

          <View style={styles.benefitsContainer}>
            {BENEFITS.map((b, i) => (
              <Animated.View key={i} entering={FadeInDown.duration(500).delay(200 + i * 100)} style={styles.benefitRow}>
                <LinearGradient
                  colors={["rgba(192, 132, 252, 0.2)", "rgba(108, 92, 231, 0.1)"]}
                  style={styles.iconBox}
                >
                  <Ionicons name={b.icon as any} size={22} color="#C084FC" />
                </LinearGradient>
                <View style={styles.benefitText}>
                  <Text style={styles.benefitTitle}>{b.title}</Text>
                  <Text style={styles.benefitDesc}>{b.desc}</Text>
                </View>
              </Animated.View>
            ))}
          </View>

          <Animated.View entering={FadeIn.duration(800).delay(800)} style={styles.pricingSection}>
            <TouchableOpacity 
              style={selectedPlan === "anual" ? styles.planCardActive : styles.planCard}
              onPress={() => setSelectedPlan("anual")}
            >
              {selectedPlan === "anual" && (
                <>
                  <LinearGradient
                    colors={["rgba(108, 92, 231, 0.3)", "rgba(192, 132, 252, 0.1)"]}
                    style={StyleSheet.absoluteFill}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                  />
                  <View style={[StyleSheet.absoluteFill, styles.planBorderActive]} />
                </>
              )}
              <View style={styles.planHeader}>
                <Text style={selectedPlan === "anual" ? styles.planTitle : styles.planTitleSecondary}>Anual</Text>
                <View style={styles.saveBadge}>
                  <Text style={styles.saveText}>AHORRA 50%</Text>
                </View>
              </View>
              <Text style={selectedPlan === "anual" ? styles.planPrice : styles.planPriceSecondary}>
                $39.99 <Text style={selectedPlan === "anual" ? styles.planPeriod : styles.planPeriodSecondary}>/ año</Text>
              </Text>
              <Text style={selectedPlan === "anual" ? styles.planSub : styles.planSubSecondary}>Equivale a $3.33 al mes</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={selectedPlan === "mensual" ? styles.planCardActive : styles.planCard}
              onPress={() => setSelectedPlan("mensual")}
            >
              {selectedPlan === "mensual" && (
                <>
                  <LinearGradient
                    colors={["rgba(108, 92, 231, 0.3)", "rgba(192, 132, 252, 0.1)"]}
                    style={StyleSheet.absoluteFill}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                  />
                  <View style={[StyleSheet.absoluteFill, styles.planBorderActive]} />
                </>
              )}
              <View style={styles.planHeader}>
                <Text style={selectedPlan === "mensual" ? styles.planTitle : styles.planTitleSecondary}>Mensual</Text>
              </View>
              <Text style={selectedPlan === "mensual" ? styles.planPrice : styles.planPriceSecondary}>
                $6.99 <Text style={selectedPlan === "mensual" ? styles.planPeriod : styles.planPeriodSecondary}>/ mes</Text>
              </Text>
              <Text style={selectedPlan === "mensual" ? styles.planSub : styles.planSubSecondary}>Cancela cuando quieras</Text>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>

        <Animated.View entering={FadeInDown.duration(600).delay(1000)} style={styles.footer}>
          <TouchableOpacity style={styles.ctaBtn} onPress={handleSubscribe}>
            <LinearGradient
              colors={["#C084FC", "#6C5CE7"]}
              style={StyleSheet.absoluteFill}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            />
            <Text style={styles.ctaText}>Comenzar prueba gratis de 7 días</Text>
          </TouchableOpacity>
          <Text style={styles.terms}>Renovación automática. Cancela en cualquier momento. {"\n"}Términos y condiciones · Privacidad</Text>
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#06040A" },
  flex1: { flex: 1 },
  header: { padding: 20, alignItems: "flex-end" },
  closeBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.1)",
    alignItems: "center", justifyContent: "center"
  },
  content: { paddingHorizontal: 24, paddingBottom: 40 },
  hero: { alignItems: "center", marginBottom: 40 },
  proBadge: {
    flexDirection: "row", alignItems: "center", gap: 4,
    backgroundColor: "rgba(251, 191, 36, 0.15)",
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20,
    marginBottom: 16,
  },
  proText: { fontFamily: "Inter_700Bold", fontSize: 12, color: "#FBBF24", letterSpacing: 1 },
  title: { fontFamily: "PlayfairDisplay_700Bold", fontSize: 42, color: "#fff", textAlign: "center" },
  subtitle: {
    fontFamily: "Inter_400Regular", fontSize: 16, color: "rgba(255,255,255,0.6)",
    textAlign: "center", marginTop: 12, lineHeight: 24, paddingHorizontal: 20
  },
  benefitsContainer: { gap: 24, marginBottom: 40 },
  benefitRow: { flexDirection: "row", alignItems: "center", gap: 16 },
  iconBox: {
    width: 52, height: 52, borderRadius: 16,
    alignItems: "center", justifyContent: "center"
  },
  benefitText: { flex: 1 },
  benefitTitle: { fontFamily: "Inter_600SemiBold", fontSize: 17, color: "#fff", marginBottom: 4 },
  benefitDesc: { fontFamily: "Inter_400Regular", fontSize: 14, color: "rgba(255,255,255,0.5)", lineHeight: 20 },
  
  pricingSection: { gap: 16 },
  planCardActive: {
    borderRadius: 20, padding: 20, overflow: "hidden",
    backgroundColor: "rgba(192, 132, 252, 0.05)"
  },
  planBorderActive: {
    borderWidth: 2, borderColor: "#C084FC", borderRadius: 20,
  },
  planHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  planTitle: { fontFamily: "Inter_600SemiBold", fontSize: 18, color: "#fff" },
  saveBadge: { backgroundColor: "#C084FC", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  saveText: { fontFamily: "Inter_700Bold", fontSize: 10, color: "#fff" },
  planPrice: { fontFamily: "Inter_700Bold", fontSize: 32, color: "#fff" },
  planPeriod: { fontFamily: "Inter_500Medium", fontSize: 16, color: "rgba(255,255,255,0.6)" },
  planSub: { fontFamily: "Inter_400Regular", fontSize: 13, color: "rgba(255,255,255,0.5)", marginTop: 4 },

  planCard: {
    borderRadius: 20, padding: 20, borderWidth: 1, borderColor: "rgba(255,255,255,0.1)",
    backgroundColor: "rgba(255,255,255,0.02)"
  },
  planTitleSecondary: { fontFamily: "Inter_600SemiBold", fontSize: 18, color: "rgba(255,255,255,0.8)" },
  planPriceSecondary: { fontFamily: "Inter_700Bold", fontSize: 24, color: "rgba(255,255,255,0.9)" },
  planPeriodSecondary: { fontFamily: "Inter_500Medium", fontSize: 14, color: "rgba(255,255,255,0.5)" },
  planSubSecondary: { fontFamily: "Inter_400Regular", fontSize: 13, color: "rgba(255,255,255,0.4)", marginTop: 4 },

  footer: { padding: 24, paddingTop: 10, backgroundColor: "#06040A" },
  ctaBtn: {
    height: 56, borderRadius: 28, overflow: "hidden",
    alignItems: "center", justifyContent: "center", marginBottom: 16
  },
  ctaText: { fontFamily: "Inter_700Bold", fontSize: 16, color: "#fff" },
  terms: { fontFamily: "Inter_400Regular", fontSize: 11, color: "rgba(255,255,255,0.3)", textAlign: "center", lineHeight: 16 }
});
