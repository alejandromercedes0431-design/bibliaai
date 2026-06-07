import React from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Colors } from "@/constants/Colors";
import { READING_PLANS_DB } from "@/constants/ReadingPlansData";
import { useReadingPlanStore } from "@/store";

const BG = Colors.dark[900];
const CARD = "rgba(255,255,255,0.03)";
const BORDER = Colors.surface.border;

export default function PlanDetailScreen() {
  const { planId } = useLocalSearchParams();
  const plan = READING_PLANS_DB.find(p => p.id === planId);
  const { activePlans, startPlan, markDayComplete, markDayIncomplete, isDayCompleted, getPlanProgress } = useReadingPlanStore();

  if (!plan) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Plan no encontrado</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={{ color: "#fff" }}>Volver</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const isActive = activePlans.some(p => p.planId === plan.id);
  const progress = getPlanProgress(plan.id, plan.durationDays);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerIconBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.planHero}>
          <View style={[styles.heroIconWrap, { backgroundColor: plan.color + "22" }]}>
            <Ionicons name={plan.icon as any} size={48} color={plan.color} />
          </View>
          <Text style={styles.heroTitle}>{plan.title}</Text>
          <Text style={styles.heroDesc}>{plan.description}</Text>
        </View>

        {!isActive ? (
          <TouchableOpacity 
            style={styles.startBtn}
            onPress={() => startPlan(plan.id)}
          >
            <LinearGradient
              colors={["#5B42FF", "#2B16B8"]}
              style={styles.startBtnGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.startBtnText}>Comenzar Plan</Text>
            </LinearGradient>
          </TouchableOpacity>
        ) : (
          <View style={styles.progressContainer}>
            <View style={styles.progressRow}>
              <Text style={styles.progressLabel}>Tu Progreso</Text>
              <Text style={[styles.progressPct, { color: plan.color }]}>{progress}%</Text>
            </View>
            <View style={styles.progressBg}>
              <View style={[styles.progressFill, { width: `${progress}%`, backgroundColor: plan.color }]} />
            </View>
          </View>
        )}

        <Text style={styles.sectionTitle}>Días del Plan</Text>
        
        {plan.days.map((day) => {
          const completed = isActive && isDayCompleted(plan.id, day.day);
          
          return (
            <View key={day.day} style={[styles.dayCard, completed && styles.dayCardCompleted]}>
              <View style={styles.dayHeader}>
                <Text style={styles.dayTitle}>Día {day.day}</Text>
                {isActive && (
                  <TouchableOpacity
                    style={styles.checkBtn}
                    onPress={() => {
                      if (completed) {
                        markDayIncomplete(plan.id, day.day);
                      } else {
                        markDayComplete(plan.id, day.day);
                      }
                    }}
                  >
                    <Ionicons 
                      name={completed ? "checkmark-circle" : "ellipse-outline"} 
                      size={28} 
                      color={completed ? plan.color : Colors.text.muted} 
                    />
                  </TouchableOpacity>
                )}
              </View>
              
              {day.readings.map((reading, i) => (
                <TouchableOpacity 
                  key={i} 
                  style={styles.readingRow}
                  onPress={() => {
                    // Navegar a la lectura si se desea
                    // router.push(`/bible/${reading.bookId}/${reading.startChapter}`);
                  }}
                >
                  <Ionicons name="book-outline" size={16} color={Colors.text.secondary} />
                  <Text style={styles.readingText}>
                    {reading.bookName} {reading.startChapter}{reading.startChapter !== reading.endChapter ? `-${reading.endChapter}` : ""}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BG,
  },
  header: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    padding: 24,
    paddingTop: 8,
    gap: 20,
  },
  planHero: {
    alignItems: "center",
    marginBottom: 8,
  },
  heroIconWrap: {
    width: 80,
    height: 80,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  heroTitle: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 28,
    color: "#fff",
    textAlign: "center",
    marginBottom: 8,
  },
  heroDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    color: Colors.text.secondary,
    textAlign: "center",
    paddingHorizontal: 16,
  },
  startBtn: {
    borderRadius: 20,
    overflow: "hidden",
  },
  startBtnGradient: {
    paddingVertical: 18,
    alignItems: "center",
  },
  startBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: "#fff",
  },
  progressContainer: {
    backgroundColor: "rgba(255,255,255,0.04)",
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  progressRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  progressLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 15,
    color: "#fff",
  },
  progressPct: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
  },
  progressBg: {
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.1)",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
  sectionTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 18,
    color: "#fff",
    marginTop: 8,
  },
  dayCard: {
    backgroundColor: CARD,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 16,
    padding: 16,
  },
  dayCardCompleted: {
    backgroundColor: "rgba(255,255,255,0.01)",
    borderColor: "rgba(255,255,255,0.03)",
    opacity: 0.6,
  },
  dayHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  dayTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: "#fff",
  },
  checkBtn: {
    padding: 4,
    marginRight: -4,
    marginTop: -4,
  },
  readingRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.05)",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    marginTop: 8,
  },
  readingText: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    color: Colors.text.primary,
    marginLeft: 10,
  },
  errorText: {
    color: "red",
    fontSize: 18,
    textAlign: "center",
    marginTop: 40,
  },
  backBtn: {
    alignSelf: "center",
    marginTop: 20,
    padding: 10,
    backgroundColor: "#333",
    borderRadius: 8,
  },
});
