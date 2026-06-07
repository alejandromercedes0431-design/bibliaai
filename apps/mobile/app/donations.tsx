import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions, Linking } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";
import { router } from "expo-router";
import { Colors } from "@/constants/Colors";

const { width } = Dimensions.get("window");

export default function DonationsScreen() {

  const handleDonate = async () => {
    // Link directo de PayPal.me del usuario
    const paypalUrl = "https://paypal.me/AlejandroMercedes4";
    try {
      await Linking.openURL(paypalUrl);
    } catch (error) {
      alert("No se pudo abrir PayPal. Asegúrate de tener navegador o la app de PayPal.");
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#0D0B14", "#06040A"]}
        style={StyleSheet.absoluteFill}
      />
      
      <SafeAreaView style={styles.flex1} edges={["top", "bottom"]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <Animated.View entering={FadeInDown.duration(600).delay(100)} style={styles.hero}>
            <View style={styles.heartWrapper}>
              <LinearGradient
                colors={["#F43F5E", "#E11D48"]}
                style={StyleSheet.absoluteFill}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              />
              <Ionicons name="heart" size={32} color="#fff" />
            </View>
            <Text style={styles.title}>Apoya este Ministerio</Text>
            <Text style={styles.subtitle}>
              BibliaAI es un proyecto 100% gratuito. Tu donación voluntaria nos ayuda a pagar los servidores de la Inteligencia Artificial y seguir llevando la Palabra de Dios a más personas sin interrupciones.
            </Text>
          </Animated.View>

          <Animated.View entering={FadeInDown.duration(600).delay(300)} style={styles.cardsContainer}>
            <View style={styles.infoCard}>
              <Ionicons name="server-outline" size={24} color="#A78BFA" />
              <View style={styles.infoTextWrap}>
                <Text style={styles.infoTitle}>Mantenimiento de IA</Text>
                <Text style={styles.infoDesc}>Cubrimos los costos de los modelos de lenguaje que generan los devocionales y responden el chat bíblico.</Text>
              </View>
            </View>

            <View style={styles.infoCard}>
              <Ionicons name="code-working-outline" size={24} color="#34D399" />
              <View style={styles.infoTextWrap}>
                <Text style={styles.infoTitle}>Desarrollo Continuo</Text>
                <Text style={styles.infoDesc}>Nos permite trabajar a tiempo completo añadiendo nuevas funciones, como comentarios y más traducciones.</Text>
              </View>
            </View>
          </Animated.View>
        </ScrollView>

        <Animated.View entering={FadeInDown.duration(600).delay(600)} style={styles.footer}>
          <TouchableOpacity style={styles.paypalBtn} onPress={handleDonate}>
            <LinearGradient
              colors={["#003087", "#0079C1"]} // Colores oficiales de PayPal aprox.
              style={StyleSheet.absoluteFill}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            />
            <Ionicons name="logo-paypal" size={24} color="#fff" />
            <Text style={styles.paypalText}>Donar vía PayPal</Text>
          </TouchableOpacity>
          <Text style={styles.terms}>Las donaciones son completamente voluntarias y seguras. No se bloquean funciones en la app si decides no donar.</Text>
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#06040A" },
  flex1: { flex: 1 },
  header: { padding: 20 },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.1)",
    alignItems: "center", justifyContent: "center"
  },
  content: { paddingHorizontal: 24, paddingBottom: 40 },
  hero: { alignItems: "center", marginBottom: 40, marginTop: 20 },
  heartWrapper: {
    width: 70, height: 70, borderRadius: 35,
    overflow: "hidden", alignItems: "center", justifyContent: "center",
    marginBottom: 24,
    borderWidth: 2, borderColor: "#F43F5E",
  },
  title: { fontFamily: "PlayfairDisplay_700Bold", fontSize: 32, color: "#fff", textAlign: "center", marginBottom: 12 },
  subtitle: {
    fontFamily: "Inter_400Regular", fontSize: 15, color: "rgba(255,255,255,0.7)",
    textAlign: "center", lineHeight: 24, paddingHorizontal: 10
  },
  cardsContainer: { gap: 16 },
  infoCard: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.03)",
    borderWidth: 1, borderColor: "rgba(255,255,255,0.08)",
    padding: 20, borderRadius: 20, gap: 16
  },
  infoTextWrap: { flex: 1 },
  infoTitle: { fontFamily: "Inter_600SemiBold", fontSize: 16, color: "#fff", marginBottom: 4 },
  infoDesc: { fontFamily: "Inter_400Regular", fontSize: 13, color: "rgba(255,255,255,0.5)", lineHeight: 18 },

  footer: { padding: 24, paddingTop: 10, backgroundColor: "#06040A", borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.05)" },
  paypalBtn: {
    height: 56, borderRadius: 28, overflow: "hidden",
    flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10,
    marginBottom: 16, marginTop: 10
  },
  paypalText: { fontFamily: "Inter_700Bold", fontSize: 17, color: "#fff" },
  terms: { fontFamily: "Inter_400Regular", fontSize: 12, color: "rgba(255,255,255,0.4)", textAlign: "center", lineHeight: 18, paddingHorizontal: 10 }
});
