import React from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "@/constants/Colors";
import { READING_PLANS_DB } from "@/constants/ReadingPlansData";
import { useReadingPlanStore } from "@/store";

export default function PlansCatalogScreen() {
  const { activePlans, getPlanProgress } = useReadingPlanStore();

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Planes de Lectura</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.subtitle}>Descubre nuevos planes para profundizar tu lectura diaria.</Text>

        {READING_PLANS_DB.map((plan) => {
          const isActive = activePlans.some(p => p.planId === plan.id);
          const progress = getPlanProgress(plan.id, plan.durationDays);

          return (
            <TouchableOpacity 
              key={plan.id}
              style={styles.planCard}
              onPress={() => router.push(`/plans/${plan.id}` as any)}
            >
              <View style={[styles.iconWrap, { backgroundColor: plan.color + "22" }]}>
                <Ionicons name={plan.icon as any} size={28} color={plan.color} />
              </View>
              <View style={styles.planInfo}>
                <Text style={styles.planTitle}>{plan.title}</Text>
                <Text style={styles.planDesc} numberOfLines={2}>{plan.description}</Text>
                <View style={styles.planMeta}>
                  <Text style={styles.planDays}>{plan.durationDays} días</Text>
                  {isActive && (
                    <Text style={[styles.planProgress, { color: plan.color }]}>
                      • {progress}% completado
                    </Text>
                  )}
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color={Colors.text.muted} />
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark[900],
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.surface.border,
    backgroundColor: Colors.dark[800],
  },
  backBtn: {
    padding: 8,
  },
  headerTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 18,
    color: "#fff",
  },
  content: {
    padding: 24,
    gap: 16,
  },
  subtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    color: Colors.text.secondary,
    marginBottom: 8,
  },
  planCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    borderRadius: 20,
    padding: 16,
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  planInfo: {
    flex: 1,
  },
  planTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: "#fff",
    marginBottom: 4,
  },
  planDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: Colors.text.secondary,
    marginBottom: 8,
  },
  planMeta: {
    flexDirection: "row",
    alignItems: "center",
  },
  planDays: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    color: Colors.text.muted,
  },
  planProgress: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    marginLeft: 8,
  },
});
