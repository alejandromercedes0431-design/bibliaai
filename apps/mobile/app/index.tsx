import { useEffect, useRef } from "react";
import { View, Text, Animated, Dimensions, StyleSheet, Image } from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Gradients } from "@/constants/Colors";

const { width, height } = Dimensions.get("window");

export default function SplashScreen() {
  const logoOpacity   = useRef(new Animated.Value(0)).current;
  const logoScale     = useRef(new Animated.Value(0.7)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const dotsOpacity   = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      // Logo entra
      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.spring(logoScale, {
          toValue: 1,
          friction: 6,
          tension: 80,
          useNativeDriver: true,
        }),
      ]),
      // Tagline aparece
      Animated.timing(taglineOpacity, {
        toValue: 1,
        duration: 600,
        delay: 200,
        useNativeDriver: true,
      }),
      // Puntos de carga
      Animated.timing(dotsOpacity, {
        toValue: 1,
        duration: 400,
        delay: 300,
        useNativeDriver: true,
      }),
    ]).start();

    const timer = setTimeout(() => {
      router.replace("/(tabs)");
    }, 2800);

    return () => clearTimeout(timer);
  }, []);

  return (
    <LinearGradient
      colors={Gradients.splash}
      locations={[0, 0.5, 1]}
      style={styles.container}
    >
      {/* Glow de fondo */}
      <View style={styles.glow} />

      {/* Logo */}
      <Animated.View style={[styles.logoContainer, { opacity: logoOpacity, transform: [{ scale: logoScale }] }]}>
        {/* Ícono generado por IA de alta calidad */}
        <Image 
          source={require("../assets/images/icon.png")} 
          style={styles.iconImage}
        />

        <Text style={styles.title}>
          Biblia<Text style={styles.titleAccent}>AI</Text>
        </Text>
      </Animated.View>

      {/* Tagline */}
      <Animated.Text style={[styles.tagline, { opacity: taglineOpacity }]}>
        La Palabra. Inteligente.
      </Animated.Text>

      {/* Dots loader */}
      <Animated.View style={[styles.dotsContainer, { opacity: dotsOpacity }]}>
        {[0, 1, 2].map((i) => (
          <LoadingDot key={i} delay={i * 150} />
        ))}
      </Animated.View>
    </LinearGradient>
  );
}

function LoadingDot({ delay }: { delay: number }) {
  const anim = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(anim, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0.3, duration: 400, useNativeDriver: true }),
      ])
    ).start();
  }, [anim, delay]);

  return (
    <Animated.View style={[styles.dot, { opacity: anim }]} />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width,
    height,
    alignItems: "center",
    justifyContent: "center",
  },
  glow: {
    position: "absolute",
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: "#6C5CE7",
    opacity: 0.12,
    top: height * 0.25,
    alignSelf: "center",
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: 24,
  },
  iconImage: {
    width: 110,
    height: 110,
    borderRadius: 28,
    marginBottom: 20,
    // Sombra para darle profundidad
    shadowColor: "#6C5CE7",
    shadowRadius: 40,
    shadowOpacity: 0.8,
    shadowOffset: { width: 0, height: 10 },
  },
  title: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 48,
    color: "#ffffff",
    letterSpacing: -1,
  },
  titleAccent: {
    color: "#7B6EFF",
  },
  tagline: {
    fontFamily: "Inter_400Regular",
    fontSize: 16,
    color: "#D8B4FE", // purple-300
    letterSpacing: 3,
    textTransform: "uppercase",
    marginBottom: 64,
  },
  dotsContainer: {
    position: "absolute",
    bottom: 80,
    flexDirection: "row",
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#C084FC", // purple-400
  },
});
