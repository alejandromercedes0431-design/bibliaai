import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Linking } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "@/constants/Colors";
import { router } from "expo-router";
import { useUserStore } from "@/store";

export function AdBanner() {
  const handleRemoveAds = () => {
    // router.push("/paywall"); // Disabled for now as requested
    alert("Próximamente: BibliaAI Pro sin anuncios");
  };

  return (
    <View style={styles.container}>
      <View style={styles.adHeader}>
        <Text style={styles.adTag}>Patrocinado</Text>
        <TouchableOpacity onPress={handleRemoveAds} style={styles.removeAdsBtn}>
          <Text style={styles.removeAdsText}>Quitar anuncios</Text>
          <Ionicons name="close" size={14} color={Colors.text.muted} />
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.adContent}
        activeOpacity={0.8}
        onPress={() => Linking.openURL("https://www.youtube.com/watch?v=dQw4w9WgXcQ")} // Simulated ad link
      >
        <LinearGradient
          colors={["rgba(255,255,255,0.05)", "rgba(255,255,255,0.02)"]}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.adIcon}>
          <Ionicons name="book" size={24} color={Colors.brand[400]} />
        </View>
        <View style={styles.adTextWrap}>
          <Text style={styles.adTitle}>Estudio Bíblico Avanzado</Text>
          <Text style={styles.adDesc}>
            Descubre nuestro curso online de teología sistemática. 50% de descuento hoy.
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={Colors.text.muted} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 30,
    marginHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.05)",
    paddingTop: 20,
  },
  adHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  adTag: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 10,
    color: Colors.brand[400],
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  removeAdsBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  removeAdsText: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    color: Colors.text.muted,
  },
  adContent: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    backgroundColor: "rgba(255,255,255,0.02)",
    gap: 16,
    overflow: "hidden",
  },
  adIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "rgba(108, 92, 231, 0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  adTextWrap: {
    flex: 1,
  },
  adTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: "#fff",
    marginBottom: 4,
  },
  adDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: "rgba(255,255,255,0.6)",
    lineHeight: 18,
  },
});
